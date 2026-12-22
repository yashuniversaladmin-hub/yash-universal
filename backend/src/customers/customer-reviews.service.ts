import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CustomerOrderStatus, OrderPaymentStatus, Prisma } from '@prisma/client';
import { MembershipService } from '../membership/membership.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductReviewDto } from './dto/create-product-review.dto';

@Injectable()
export class CustomerReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly membership: MembershipService,
  ) {}

  async create(customerId: string, dto: CreateProductReviewDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const orderItem = await tx.orderItem.findUnique({
          where: { id: dto.orderItemId },
          include: { order: true, product: { select: { sku: true } } },
        });
        if (!orderItem || orderItem.order.customerId !== customerId) {
          throw new NotFoundException('Purchased order item not found.');
        }
        if (
          orderItem.order.status !== CustomerOrderStatus.DELIVERED ||
          orderItem.order.paymentStatus !== OrderPaymentStatus.PAID
        ) {
          throw new ForbiddenException('Reviews are available only for delivered, paid purchases.');
        }
        const membership = await tx.membershipCard.findUnique({
          where: { customerId },
          select: { status: true, expiresAt: true, customer: { select: { status: true } } },
        });
        if (
          !membership ||
          membership.status !== 'ACTIVE' ||
          membership.customer.status !== 'ACTIVE' ||
          (membership.expiresAt && membership.expiresAt <= new Date())
        ) {
          throw new ForbiddenException('An active membership is required to earn review points.');
        }
        const review = await tx.productReview.create({
          data: {
            customerId,
            productId: orderItem.productId,
            orderItemId: orderItem.id,
            rating: dto.rating,
            body: dto.body.trim(),
          },
        });
        await this.membership.awardReview(tx, customerId, review.id);
        return review;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A review has already been submitted for this purchase.');
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Purchase state changed concurrently. Refresh and retry.');
      }
      throw error;
    }
  }

  listMine(customerId: string) {
    return this.prisma.productReview.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { sku: true, translations: { select: { locale: true, name: true } } } },
        orderItem: { select: { order: { select: { orderNumber: true } } } },
      },
    });
  }
}
