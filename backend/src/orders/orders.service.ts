import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CustomerOrder,
  CustomerOrderStatus,
  InventoryMovementType,
  LoyaltyRedemptionStatus,
  LoyaltyTransactionType,
  OrderPaymentStatus,
  Prisma,
} from '@prisma/client';
import { randomBytes } from 'node:crypto';
import { AuditService } from '../audit/audit.service';
import { MembershipService } from '../membership/membership.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

const orderIncludes = {
  items: { orderBy: { createdAt: 'asc' as const } },
  redemption: { include: { reward: { select: { code: true, nameEn: true, nameAr: true } } } },
};

const forwardStatuses = [
  CustomerOrderStatus.PENDING,
  CustomerOrderStatus.CONFIRMED,
  CustomerOrderStatus.PICKING,
  CustomerOrderStatus.PACKED,
  CustomerOrderStatus.DISPATCHED,
  CustomerOrderStatus.DELIVERED,
];
const deliveryFeeSar = new Prisma.Decimal('9.00');

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly membership: MembershipService,
    private readonly audit: AuditService,
  ) {}

  async create(customerId: string, dto: CreateOrderDto) {
    if (dto.paymentMethod !== 'COD') {
      throw new BadRequestException(
        'Online and Apple Pay payments are not enabled. Select Cash on Delivery.',
      );
    }
    const existing = await this.prisma.customerOrder.findUnique({
      where: { idempotencyKey: dto.idempotencyKey },
      include: orderIncludes,
    });
    if (existing) {
      if (existing.customerId !== customerId) throw new ConflictException('Idempotency key has already been used.');
      return existing;
    }

    const quantities = new Map<string, number>();
    for (const item of dto.items) {
      const sku = item.sku.trim().toUpperCase();
      const quantity = (quantities.get(sku) ?? 0) + item.quantity;
      if (quantity > 100) throw new BadRequestException('Combined quantity for one product cannot exceed 100.');
      quantities.set(sku, quantity);
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const [customer, card] = await Promise.all([
          tx.customer.findUnique({ where: { id: customerId } }),
          tx.membershipCard.findUnique({
            where: { customerId },
            select: { status: true, expiresAt: true },
          }),
        ]);
        if (!customer || customer.status !== 'ACTIVE') throw new ForbiddenException('An active customer account is required.');
        if (!card || card.status !== 'ACTIVE' || (card.expiresAt && card.expiresAt <= new Date())) {
          throw new ForbiddenException('An active membership card is required to place an order.');
        }

        const now = new Date();
        const lines: Array<{
          productId: string;
          inventoryId: string;
          sku: string;
          productName: string;
          quantity: number;
          unitPrice: Prisma.Decimal;
        }> = [];
        let subtotal = new Prisma.Decimal(0);
        let vatAmount = new Prisma.Decimal(0);

        for (const [sku, quantity] of quantities.entries()) {
          const product = await tx.product.findFirst({
            where: { sku, active: true, category: { active: true } },
            include: {
              translations: true,
              prices: {
                where: { active: true, startsAt: { lte: now }, OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
                orderBy: { startsAt: 'desc' },
                take: 1,
              },
              inventories: {
                where: { warehouse: { active: true } },
                orderBy: { warehouse: { code: 'asc' } },
              },
            },
          });
          const price = product?.prices[0];
          if (!product || !price) throw new NotFoundException(`Product ${sku} is unavailable.`);
          const inventory = product.inventories.find(
            (entry) => entry.onHand - entry.reserved - entry.damaged >= quantity,
          );
          if (!inventory) throw new ConflictException(`Insufficient stock for product ${sku}.`);

          await tx.inventory.update({
            where: { id: inventory.id },
            data: { reserved: { increment: quantity } },
          });
          const name =
            product.translations.find((translation) => translation.locale === 'EN')?.name ??
            product.translations[0]?.name ??
            product.sku;
          lines.push({
            productId: product.id,
            inventoryId: inventory.id,
            sku: product.sku,
            productName: name,
            quantity,
            unitPrice: price.amount,
          });
          subtotal = subtotal.plus(price.amount.mul(quantity));
          vatAmount = vatAmount.plus(
            price.amount.mul(quantity).mul(product.vatRate).div(100).toDecimalPlaces(2),
          );
        }
        subtotal = subtotal.toDecimalPlaces(2);
        vatAmount = vatAmount.toDecimalPlaces(2);

        let redemption: {
          id: string;
          customerId: string;
          status: LoyaltyRedemptionStatus;
          orderId: string | null;
          expiresAt: Date | null;
          discountAmount: Prisma.Decimal | null;
          reward: { type: string };
        } | null = null;
        if (dto.redemptionId) {
          redemption = await tx.loyaltyRedemption.findUnique({
            where: { id: dto.redemptionId },
            include: { reward: { select: { type: true } } },
          });
          if (
            !redemption ||
            redemption.customerId !== customerId ||
            redemption.status !== LoyaltyRedemptionStatus.PENDING ||
            redemption.orderId ||
            !redemption.expiresAt ||
            redemption.expiresAt <= now ||
            redemption.reward.type !== 'DISCOUNT' ||
            !redemption.discountAmount
          ) {
            throw new ConflictException('Discount redemption is invalid, expired, or already used.');
          }
        }

        const discount = redemption?.discountAmount
          ? Prisma.Decimal.min(redemption.discountAmount, subtotal)
          : new Prisma.Decimal(0);
        const vatRatio = subtotal.isZero()
          ? new Prisma.Decimal(0)
          : subtotal.minus(discount).dividedBy(subtotal);
        const totalVat = vatAmount
          .mul(vatRatio)
          .plus(deliveryFeeSar.mul('0.15'))
          .toDecimalPlaces(2);
        const total = subtotal
          .minus(discount)
          .plus(deliveryFeeSar)
          .plus(totalVat)
          .toDecimalPlaces(2);
        const orderNumber = `YU-${Date.now()}-${randomBytes(4).toString('hex').toUpperCase()}`;
        const order = await tx.customerOrder.create({
          data: {
            orderNumber,
            customerId,
            paymentMethod: dto.paymentMethod,
            paymentStatus: OrderPaymentStatus.PENDING,
            subtotal,
            discount,
            deliveryFee: deliveryFeeSar,
            vatAmount: totalVat,
            total,
            deliveryAddress: dto.deliveryAddress.trim(),
            idempotencyKey: dto.idempotencyKey,
            items: {
              create: lines,
            },
          },
          include: orderIncludes,
        });
        if (redemption) {
          await tx.loyaltyRedemption.update({
            where: { id: redemption.id },
            data: { orderId: order.id },
          });
        }
        return order;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Stock changed concurrently. Refresh the cart and retry.');
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const raced = await this.prisma.customerOrder.findUnique({
          where: { idempotencyKey: dto.idempotencyKey },
          include: orderIncludes,
        });
        if (raced?.customerId === customerId) return raced;
        throw new ConflictException('Order idempotency key has already been used.');
      }
      throw error;
    }
  }

  listMine(customerId: string) {
    return this.prisma.customerOrder.findMany({
      where: { customerId },
      take: 100,
      orderBy: { createdAt: 'desc' },
      include: orderIncludes,
    });
  }

  async getMine(customerId: string, id: string) {
    const order = await this.prisma.customerOrder.findUnique({
      where: { id },
      include: orderIncludes,
    });
    if (!order || order.customerId !== customerId) throw new NotFoundException('Order not found.');
    return order;
  }

  async cancelMine(customerId: string, id: string) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const order = await tx.customerOrder.findUnique({
          where: { id },
          include: { items: true, redemption: true },
        });
        if (!order || order.customerId !== customerId) throw new NotFoundException('Order not found.');
        if (order.status === CustomerOrderStatus.CANCELLED) return order;
        if (
          (order.status !== CustomerOrderStatus.PENDING && order.status !== CustomerOrderStatus.CONFIRMED) ||
          order.paymentStatus === OrderPaymentStatus.PAID
        ) {
          throw new ConflictException('This order can no longer be cancelled online.');
        }
        await this.releaseOrderReservations(tx, order);
        if (order.redemption && order.redemption.status === LoyaltyRedemptionStatus.PENDING) {
          await this.membership.refundRedemptionPoints(
            tx,
            order.redemption.id,
            order.customerId,
            order.redemption.pointsSpent,
          );
          await tx.loyaltyRedemption.update({
            where: { id: order.redemption.id },
            data: { status: LoyaltyRedemptionStatus.CANCELLED },
          });
        }
        return tx.customerOrder.update({
          where: { id: order.id },
          data: { status: CustomerOrderStatus.CANCELLED, cancelledAt: new Date() },
          include: orderIncludes,
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Order changed concurrently. Refresh and retry.');
      }
      throw error;
    }
  }

  async listAdmin(status?: CustomerOrderStatus) {
    return this.prisma.customerOrder.findMany({
      where: status ? { status } : undefined,
      take: 300,
      orderBy: { createdAt: 'desc' },
      include: {
        ...orderIncludes,
        customer: { select: { id: true, name: true, phone: true, email: true } },
      },
    });
  }

  async getAdmin(id: string) {
    const order = await this.prisma.customerOrder.findUnique({
      where: { id },
      include: {
        ...orderIncludes,
        customer: { select: { id: true, name: true, email: true, phone: true } },
      },
    });
    if (!order) throw new NotFoundException('Order not found.');
    return order;
  }

  async updateAdmin(id: string, dto: UpdateOrderStatusDto, actorId: string) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const order = await tx.customerOrder.findUnique({
          where: { id },
          include: { items: true, redemption: true },
        });
        if (!order) throw new NotFoundException('Order not found.');
        this.validateTransition(order, dto);
        const nextPaymentStatus =
          dto.status === CustomerOrderStatus.REFUNDED
            ? OrderPaymentStatus.REFUNDED
            : dto.paymentStatus ?? order.paymentStatus;

        if (dto.status === CustomerOrderStatus.CANCELLED && order.status !== CustomerOrderStatus.CANCELLED) {
          await this.releaseOrderReservations(tx, order);
          if (order.redemption && order.redemption.status === LoyaltyRedemptionStatus.PENDING) {
            await this.membership.refundRedemptionPoints(
              tx,
              order.redemption.id,
              order.customerId,
              order.redemption.pointsSpent,
            );
            await tx.loyaltyRedemption.update({
              where: { id: order.redemption.id },
              data: { status: LoyaltyRedemptionStatus.CANCELLED },
            });
          }
        }

        const deliveredNow = dto.status === CustomerOrderStatus.DELIVERED && order.status !== CustomerOrderStatus.DELIVERED;
        if (deliveredNow) await this.fulfillOrderInventory(tx, order, actorId);

        if (dto.status === CustomerOrderStatus.REFUNDED) {
          const earned = await tx.loyaltyTransaction.findFirst({
            where: { orderId: order.id, type: LoyaltyTransactionType.ORDER_EARN },
          });
          if (earned) await this.membership.reverseDeliveredOrder(tx, order as CustomerOrder, dto.reason.trim());
          if (order.redemption && order.redemption.status !== LoyaltyRedemptionStatus.REVERSED) {
            await this.membership.refundRedemptionPoints(
              tx,
              order.redemption.id,
              order.customerId,
              order.redemption.pointsSpent,
            );
            await tx.loyaltyRedemption.update({
              where: { id: order.redemption.id },
              data: { status: LoyaltyRedemptionStatus.REVERSED },
            });
          }
        } else if (
          nextPaymentStatus === OrderPaymentStatus.PAID &&
          (dto.status === CustomerOrderStatus.DELIVERED || order.status === CustomerOrderStatus.DELIVERED)
        ) {
          await this.membership.awardDeliveredOrder(tx, order as CustomerOrder);
        }

        if (deliveredNow && order.redemption?.status === LoyaltyRedemptionStatus.PENDING) {
          await tx.loyaltyRedemption.update({
            where: { id: order.redemption.id },
            data: { status: LoyaltyRedemptionStatus.COMPLETED },
          });
        }

        const updated = await tx.customerOrder.update({
          where: { id },
          data: {
            status: dto.status,
            paymentStatus: nextPaymentStatus,
            deliveredAt: deliveredNow ? new Date() : undefined,
            cancelledAt: dto.status === CustomerOrderStatus.CANCELLED ? new Date() : undefined,
          },
          include: orderIncludes,
        });
        await this.audit.write(tx, {
          actorId,
          action: 'CUSTOMER_ORDER_STATUS_CHANGED',
          entityType: 'customer_order',
          entityId: id,
          beforeData: { status: order.status, paymentStatus: order.paymentStatus },
          afterData: { status: updated.status, paymentStatus: updated.paymentStatus },
          reason: dto.reason.trim(),
        });
        return updated;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Order state or inventory changed concurrently. Refresh and retry.');
      }
      throw error;
    }
  }

  private validateTransition(
    order: Pick<CustomerOrder, 'status' | 'paymentStatus'>,
    dto: UpdateOrderStatusDto,
  ) {
    if (dto.status === CustomerOrderStatus.CANCELLED) {
      if (
        order.status === CustomerOrderStatus.DELIVERED ||
        order.status === CustomerOrderStatus.CANCELLED ||
        order.status === CustomerOrderStatus.REFUNDED
      ) {
        throw new ConflictException('A delivered or resolved order cannot be cancelled.');
      }
      if (order.paymentStatus === OrderPaymentStatus.PAID) {
        throw new ConflictException('Paid orders must be refunded through the refund workflow.');
      }
    } else if (dto.status === CustomerOrderStatus.REFUNDED) {
      if (order.status !== CustomerOrderStatus.DELIVERED || order.paymentStatus !== OrderPaymentStatus.PAID) {
        throw new ConflictException('Only a delivered and paid order can be refunded.');
      }
    } else {
      const currentIndex = forwardStatuses.findIndex((status) => status === order.status);
      const nextIndex = forwardStatuses.findIndex((status) => status === dto.status);
      if (nextIndex < 0 || nextIndex !== currentIndex + 1) {
        if (dto.status !== order.status) throw new ConflictException('Order status transition is not allowed.');
      }
    }

    if (dto.paymentStatus === OrderPaymentStatus.REFUNDED && dto.status !== CustomerOrderStatus.REFUNDED) {
      throw new BadRequestException('Set the order status to REFUNDED to refund a payment.');
    }
    if (dto.paymentStatus === OrderPaymentStatus.FAILED && order.paymentStatus === OrderPaymentStatus.PAID) {
      throw new ConflictException('A paid order cannot be marked as payment failed.');
    }
    if (dto.paymentStatus === OrderPaymentStatus.PAID && order.paymentStatus === OrderPaymentStatus.REFUNDED) {
      throw new ConflictException('A refunded payment cannot be marked as paid.');
    }
  }

  private async releaseOrderReservations(
    tx: Prisma.TransactionClient,
    order: { id: string; items: Array<{ inventoryId: string; quantity: number }> },
  ) {
    for (const item of order.items) {
      await tx.inventory.update({
        where: { id: item.inventoryId },
        data: { reserved: { decrement: item.quantity } },
      });
    }
  }

  private async fulfillOrderInventory(
    tx: Prisma.TransactionClient,
    order: { id: string; items: Array<{ inventoryId: string; quantity: number; sku: string }> },
    actorId: string,
  ) {
    for (const item of order.items) {
      const before = await tx.inventory.findUnique({ where: { id: item.inventoryId } });
      if (!before || before.reserved < item.quantity || before.onHand < item.quantity) {
        throw new ConflictException(`Reserved inventory for ${item.sku} is unavailable.`);
      }
      const updated = await tx.inventory.update({
        where: { id: item.inventoryId },
        data: {
          onHand: { decrement: item.quantity },
          reserved: { decrement: item.quantity },
        },
      });
      await tx.inventoryMovement.create({
        data: {
          inventoryId: item.inventoryId,
          type: InventoryMovementType.ADJUSTMENT,
          quantity: -item.quantity,
          beforeQty: before.onHand,
          afterQty: updated.onHand,
          reason: `Fulfilled order ${order.id}.`,
          actorId,
        },
      });
    }
  }
}
