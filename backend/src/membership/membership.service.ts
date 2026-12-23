import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CustomerOrder,
  LoyaltyRedemptionStatus,
  LoyaltyRewardType,
  LoyaltyTransactionType,
  MembershipTier,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RedeemRewardDto } from './dto/membership.dto';
import { calculateEarnedPoints } from './points';

const activeRewardWhere = (now: Date) => ({
  active: true,
  startsAt: { lte: now },
  OR: [{ endsAt: null }, { endsAt: { gt: now } }],
});

@Injectable()
export class MembershipService {
  constructor(private readonly prisma: PrismaService) {}

  async getMyMembership(customerId: string) {
    const membership = await this.prisma.membershipCard.findUnique({
      where: { customerId },
      include: {
        customer: { select: { id: true, name: true, email: true, phone: true, status: true } },
        tier: true,
      },
    });
    const wallet = await this.prisma.loyaltyWallet.findUnique({ where: { customerId } });
    this.assertActive(membership, wallet);
    if (!wallet) throw new NotFoundException('Loyalty wallet not found.');
    return {
      membership,
      wallet: {
        availablePoints: wallet.availablePoints,
        totalEarned: wallet.totalEarned,
        totalRedeemed: wallet.totalRedeemed,
        lifetimeSpend: wallet.lifetimeSpend,
      },
    };
  }

  async getMyBarcode(customerId: string) {
    const membership = await this.prisma.membershipCard.findUnique({
      where: { customerId },
      select: { barcodeNumber: true, status: true, expiresAt: true, customer: { select: { status: true } } },
    });
    if (!membership || membership.status !== 'ACTIVE' || membership.customer.status !== 'ACTIVE') {
      throw new NotFoundException('Active membership card not found.');
    }
    if (membership.expiresAt && membership.expiresAt <= new Date()) {
      throw new ForbiddenException('Membership card has expired.');
    }
    return membership.barcodeNumber;
  }

  listActiveTiers() {
    return this.prisma.membershipTier.findMany({
      where: { active: true },
      orderBy: { sortOrder: 'asc' },
      select: {
        id: true,
        code: true,
        nameEn: true,
        nameAr: true,
        color: true,
        benefitsEn: true,
        benefitsAr: true,
      },
    });
  }

  async getPublicSettings() {
    const settings = await this.prisma.loyaltySettings.findUnique({ where: { id: 'default' } });
    if (!settings) throw new NotFoundException('Loyalty program settings are not configured.');
    return {
      spendAmount: settings.spendAmount,
      pointsPerSpend: settings.pointsPerSpend,
      reviewPoints: settings.reviewPoints,
      currency: settings.currency,
    };
  }

  async getBalance(customerId: string) {
    const wallet = await this.prisma.loyaltyWallet.findUnique({ where: { customerId } });
    const membership = await this.prisma.membershipCard.findUnique({
      where: { customerId },
      select: { status: true, expiresAt: true, customer: { select: { status: true } } },
    });
    this.assertActive(membership, wallet);
    if (!wallet) throw new NotFoundException('Loyalty wallet not found.');
    return {
      availablePoints: wallet.availablePoints,
      totalEarned: wallet.totalEarned,
      totalRedeemed: wallet.totalRedeemed,
      lifetimeSpend: wallet.lifetimeSpend,
    };
  }

  async getHistory(customerId: string, limit = 100) {
    const wallet = await this.prisma.loyaltyWallet.findUnique({ where: { customerId } });
    if (!wallet) throw new NotFoundException('Loyalty wallet not found.');
    return this.prisma.loyaltyTransaction.findMany({
      where: { walletId: wallet.id },
      take: Math.min(Math.max(limit, 1), 200),
      orderBy: { createdAt: 'desc' },
      include: {
        order: { select: { orderNumber: true } },
        redemption: {
          select: {
            id: true,
            status: true,
            discountAmount: true,
            expiresAt: true,
            reward: { select: { nameEn: true, nameAr: true, type: true } },
          },
        },
      },
    });
  }

  async getRewards(customerId: string) {
    const { membership, wallet } = await this.getMyMembership(customerId);
    const now = new Date();
    const rewards = await this.prisma.loyaltyReward.findMany({
      where: activeRewardWhere(now),
      include: {
        requiredTier: { select: { id: true, code: true, sortOrder: true, active: true } },
        product: { select: { sku: true, translations: true, unit: true } },
      },
      orderBy: [{ pointsCost: 'asc' }, { code: 'asc' }],
    });
    return rewards.map((reward) => ({
      ...reward,
      availableQuantity: reward.stockQuantity === null ? null : reward.stockQuantity - reward.reservedQuantity,
      canRedeem:
        wallet.availablePoints >= reward.pointsCost &&
        (!reward.requiredTier || (reward.requiredTier.active && membership.tier.sortOrder >= reward.requiredTier.sortOrder)) &&
        (reward.stockQuantity === null || reward.stockQuantity > reward.reservedQuantity),
    }));
  }

  async redeemReward(customerId: string, dto: RedeemRewardDto) {
    const existing = await this.prisma.loyaltyRedemption.findUnique({
      where: { idempotencyKey: dto.idempotencyKey },
      include: { reward: true },
    });
    if (existing) {
      if (existing.customerId !== customerId) throw new ConflictException('Idempotency key has already been used.');
      return existing;
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const [reward, card, wallet] = await Promise.all([
          tx.loyaltyReward.findUnique({
            where: { id: dto.rewardId },
            include: { requiredTier: true },
          }),
          tx.membershipCard.findUnique({
            where: { customerId },
            include: { tier: true, customer: { select: { status: true } } },
          }),
          tx.loyaltyWallet.findUnique({ where: { customerId } }),
        ]);
        if (!reward || (reward.type === LoyaltyRewardType.DISCOUNT && reward.discountAmount === null)) {
          throw new NotFoundException('Reward not found.');
        }
        this.assertActive(card, wallet);
        if (!wallet) throw new NotFoundException('Loyalty wallet not found.');
        this.assertRewardEligibility(reward, card, wallet, new Date());

        if (reward.type === LoyaltyRewardType.FREE_PRODUCT) {
          if (!reward.productId || reward.stockQuantity === null) {
            throw new ConflictException('Free-product reward is not configured with product stock.');
          }
          if (reward.stockQuantity <= reward.reservedQuantity) {
            throw new ConflictException('This reward is out of stock.');
          }
        }
        if (wallet.availablePoints < reward.pointsCost) {
          throw new BadRequestException('Insufficient loyalty points.');
        }
        if (reward.perCustomerLimit !== null) {
          const used = await tx.loyaltyRedemption.count({
            where: {
              customerId,
              rewardId: reward.id,
              status: { in: [LoyaltyRedemptionStatus.PENDING, LoyaltyRedemptionStatus.COMPLETED] },
            },
          });
          if (used >= reward.perCustomerLimit) {
            throw new ConflictException('This reward has reached its per-customer redemption limit.');
          }
        }

        let inventoryId: string | undefined;
        if (reward.type === LoyaltyRewardType.FREE_PRODUCT && reward.productId) {
          const inventories = await tx.inventory.findMany({
            where: { productId: reward.productId, warehouse: { active: true } },
            orderBy: { warehouse: { code: 'asc' } },
          });
          const inventory = inventories.find((entry) => entry.onHand - entry.reserved - entry.damaged > 0);
          if (!inventory) throw new ConflictException('The reward product is out of stock.');
          inventoryId = inventory.id;
          await tx.inventory.update({
            where: { id: inventory.id },
            data: { reserved: { increment: 1 } },
          });
          await tx.loyaltyReward.update({
            where: { id: reward.id },
            data: { reservedQuantity: { increment: 1 } },
          });
        }

        const redemption = await tx.loyaltyRedemption.create({
          data: {
            customerId,
            rewardId: reward.id,
            inventoryId,
            pointsSpent: reward.pointsCost,
            discountAmount: reward.discountAmount,
            idempotencyKey: dto.idempotencyKey,
            expiresAt: reward.type === LoyaltyRewardType.DISCOUNT
              ? new Date(Date.now() + 30 * 60 * 1000)
              : null,
          },
          include: { reward: true },
        });
        await tx.loyaltyWallet.update({
          where: { id: wallet.id },
          data: {
            availablePoints: { decrement: reward.pointsCost },
            totalRedeemed: { increment: reward.pointsCost },
          },
        });
        await tx.loyaltyTransaction.create({
          data: {
            walletId: wallet.id,
            redemptionId: redemption.id,
            type: LoyaltyTransactionType.REDEMPTION,
            pointsDelta: -reward.pointsCost,
            reason: `Redeemed reward ${reward.code}.`,
            idempotencyKey: `redemption:${redemption.id}`,
          },
        });
        return redemption;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Points or reward stock changed concurrently. Refresh and retry.');
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const raced = await this.prisma.loyaltyRedemption.findUnique({
          where: { idempotencyKey: dto.idempotencyKey },
          include: { reward: true },
        });
        if (raced?.customerId === customerId) return raced;
        throw new ConflictException('Idempotency key has already been used.');
      }
      throw error;
    }
  }

  async cancelRedemption(customerId: string, redemptionId: string) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const redemption = await tx.loyaltyRedemption.findUnique({
          where: { id: redemptionId },
          include: { reward: true },
        });
        if (!redemption || redemption.customerId !== customerId) {
          throw new NotFoundException('Redemption not found.');
        }
        if (redemption.status !== LoyaltyRedemptionStatus.PENDING || redemption.orderId) {
          throw new ConflictException('This redemption can no longer be cancelled.');
        }
        await this.refundRedemptionPoints(tx, redemption.id, redemption.customerId, redemption.pointsSpent);
        await this.releaseRewardStock(tx, redemption);
        return tx.loyaltyRedemption.update({
          where: { id: redemption.id },
          data: { status: LoyaltyRedemptionStatus.CANCELLED },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      this.throwForConcurrency(error, 'Redemption changed concurrently. Refresh and retry.');
    }
  }

  async getLeaderboard() {
    const wallets = await this.prisma.loyaltyWallet.findMany({
      where: { customer: { status: 'ACTIVE', membershipCard: { status: 'ACTIVE' } } },
      take: 10,
      orderBy: [{ totalEarned: 'desc' }, { updatedAt: 'asc' }],
      include: {
        customer: { select: { name: true, membershipCard: { include: { tier: true } } } },
      },
    });
    return wallets.map((wallet, index) => ({
      rank: index + 1,
      displayName: `${wallet.customer.name.trim().slice(0, 1)}•••`,
      points: wallet.totalEarned,
      tier: wallet.customer.membershipCard?.tier.nameEn ?? 'Silver',
    }));
  }

  async awardDeliveredOrder(tx: Prisma.TransactionClient, order: CustomerOrder) {
    const [existing, wallet, settings] = await Promise.all([
      tx.loyaltyTransaction.findFirst({
        where: { orderId: order.id, type: LoyaltyTransactionType.ORDER_EARN },
      }),
      tx.loyaltyWallet.findUnique({ where: { customerId: order.customerId } }),
      tx.loyaltySettings.findUnique({ where: { id: 'default' } }),
    ]);
    if (existing || !wallet || !settings) return;
    const points = calculateEarnedPoints(order.total, settings.spendAmount, settings.pointsPerSpend);
    if (!points) return;
    const updatedWallet = await tx.loyaltyWallet.update({
      where: { id: wallet.id },
      data: {
        availablePoints: { increment: points },
        totalEarned: { increment: points },
        lifetimeSpend: { increment: order.total },
      },
    });
    await tx.loyaltyTransaction.create({
      data: {
        walletId: wallet.id,
        orderId: order.id,
        type: LoyaltyTransactionType.ORDER_EARN,
        pointsDelta: points,
        amountSar: order.total,
        reason: `Earned for delivered order ${order.orderNumber}.`,
        idempotencyKey: `order-earn:${order.id}`,
      },
    });
    await this.refreshTier(tx, order.customerId, updatedWallet);
  }

  async reverseDeliveredOrder(tx: Prisma.TransactionClient, order: CustomerOrder, reason: string) {
    const [earned, wallet] = await Promise.all([
      tx.loyaltyTransaction.findFirst({
        where: { orderId: order.id, type: LoyaltyTransactionType.ORDER_EARN },
      }),
      tx.loyaltyWallet.findUnique({ where: { customerId: order.customerId } }),
    ]);
    if (!earned || !wallet) return;
    const alreadyReversed = await tx.loyaltyTransaction.findFirst({
      where: { orderId: order.id, type: LoyaltyTransactionType.REVERSAL },
    });
    if (alreadyReversed) return;
    const updatedWallet = await tx.loyaltyWallet.update({
      where: { id: wallet.id },
      data: {
        availablePoints: { decrement: earned.pointsDelta },
        lifetimeSpend: { decrement: earned.amountSar ?? new Prisma.Decimal(0) },
      },
    });
    await tx.loyaltyTransaction.create({
      data: {
        walletId: wallet.id,
        orderId: order.id,
        type: LoyaltyTransactionType.REVERSAL,
        pointsDelta: -earned.pointsDelta,
        amountSar: earned.amountSar,
        reason,
        idempotencyKey: `order-reversal:${order.id}`,
      },
    });
    await this.refreshTier(tx, order.customerId, updatedWallet);
  }

  async awardReview(tx: Prisma.TransactionClient, customerId: string, reviewId: string) {
    const [wallet, settings] = await Promise.all([
      tx.loyaltyWallet.findUnique({ where: { customerId } }),
      tx.loyaltySettings.findUnique({ where: { id: 'default' } }),
    ]);
    if (!wallet || !settings || settings.reviewPoints <= 0) return;
    const updatedWallet = await tx.loyaltyWallet.update({
      where: { id: wallet.id },
      data: {
        availablePoints: { increment: settings.reviewPoints },
        totalEarned: { increment: settings.reviewPoints },
      },
    });
    await tx.loyaltyTransaction.create({
      data: {
        walletId: wallet.id,
        type: LoyaltyTransactionType.REVIEW_EARN,
        pointsDelta: settings.reviewPoints,
        reason: 'Points awarded for a verified product review.',
        idempotencyKey: `review-earn:${reviewId}`,
      },
    });
    await this.refreshTier(tx, customerId, updatedWallet);
  }

  async refundRedemptionPoints(
    tx: Prisma.TransactionClient,
    redemptionId: string,
    customerId: string,
    points: number,
  ) {
    const wallet = await tx.loyaltyWallet.findUnique({ where: { customerId } });
    if (!wallet) throw new NotFoundException('Loyalty wallet not found.');
    await tx.loyaltyWallet.update({
      where: { id: wallet.id },
      data: {
        availablePoints: { increment: points },
        totalRedeemed: { decrement: points },
      },
    });
    await tx.loyaltyTransaction.create({
      data: {
        walletId: wallet.id,
        redemptionId,
        type: LoyaltyTransactionType.REVERSAL,
        pointsDelta: points,
        reason: 'Points returned after redemption cancellation.',
        idempotencyKey: `redemption-reversal:${redemptionId}`,
      },
    });
  }

  async releaseRewardStock(tx: Prisma.TransactionClient, redemption: {
    id: string;
    inventoryId: string | null;
    rewardId: string;
    quantity: number;
  }) {
    if (!redemption.inventoryId) return;
    await tx.inventory.update({
      where: { id: redemption.inventoryId },
      data: { reserved: { decrement: redemption.quantity } },
    });
    await tx.loyaltyReward.update({
      where: { id: redemption.rewardId },
      data: { reservedQuantity: { decrement: redemption.quantity } },
    });
  }

  async refreshTier(
    tx: Prisma.TransactionClient,
    customerId: string,
    wallet: { lifetimeSpend: Prisma.Decimal; totalEarned: number },
  ) {
    const tiers = await tx.membershipTier.findMany({
      where: { active: true },
      orderBy: { sortOrder: 'desc' },
    });
    const tier = tiers.find((candidate) =>
      wallet.lifetimeSpend.greaterThanOrEqualTo(candidate.minimumLifetimeSpend) &&
      wallet.totalEarned >= candidate.minimumPoints
    );
    if (!tier) return;
    const card = await tx.membershipCard.findUnique({ where: { customerId } });
    if (!card || card.tierId === tier.id) return;
    const expiresAt = tier.validityDays
      ? new Date(Date.now() + tier.validityDays * 24 * 60 * 60 * 1000)
      : null;
    await tx.membershipCard.update({
      where: { id: card.id },
      data: { tierId: tier.id, expiresAt },
    });
  }

  private assertRewardEligibility(
    reward: {
      active: boolean;
      startsAt: Date;
      endsAt: Date | null;
      requiredTier: MembershipTier | null;
    },
    card: { status: string; expiresAt: Date | null; tier: MembershipTier; customer: { status: string } },
    wallet: { id: string; availablePoints: number } | null,
    now: Date,
  ) {
    this.assertActive(card, wallet);
    if (!reward.active || reward.startsAt > now || (reward.endsAt && reward.endsAt <= now)) {
      throw new ConflictException('Reward is not currently available.');
    }
    if (reward.requiredTier && (
      !reward.requiredTier.active || card.tier.sortOrder < reward.requiredTier.sortOrder
    )) {
      throw new ForbiddenException('Your membership tier is not eligible for this reward.');
    }
  }

  private assertActive(
    membership: {
      status: string;
      expiresAt?: Date | null;
      customer: { status: string };
    } | null,
    wallet: { id: string } | null,
  ): asserts membership is NonNullable<typeof membership> {
    if (!membership || membership.status !== 'ACTIVE' || membership.customer.status !== 'ACTIVE') {
      throw new ForbiddenException('An active customer membership is required.');
    }
    if (membership.expiresAt && membership.expiresAt <= new Date()) {
      throw new ForbiddenException('Membership card has expired.');
    }
    if (!wallet) throw new NotFoundException('Loyalty wallet not found.');
  }

  private throwForConcurrency(error: unknown, message: string): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError && ['P2034', 'P2002'].includes(error.code)) {
      throw new ConflictException(message);
    }
    throw error;
  }
}
