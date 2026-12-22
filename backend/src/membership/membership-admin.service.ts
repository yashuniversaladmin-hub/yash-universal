import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  InventoryMovementType,
  LoyaltyRedemptionStatus,
  LoyaltyRewardType,
  LoyaltyTransactionType,
  MembershipStatus,
  Prisma,
} from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { generateMembershipCredentials } from './card-credentials';
import {
  AdminAdjustPointsDto,
  CreateMembershipDto,
  CreateRewardDto,
  ReissueMembershipDto,
  UpdateLoyaltySettingsDto,
  UpdateMembershipStatusDto,
  UpdateRedemptionStatusDto,
  UpdateRewardDto,
  UpdateTierDto,
} from './dto/membership.dto';
import { MembershipService } from './membership.service';

@Injectable()
export class MembershipAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly membership: MembershipService,
  ) {}

  listMembers(search?: string) {
    const query = search?.trim();
    return this.prisma.membershipCard.findMany({
      where: query
        ? {
            OR: [
              { membershipId: { contains: query, mode: 'insensitive' } },
              { serialNumber: { contains: query, mode: 'insensitive' } },
              { barcodeNumber: { contains: query, mode: 'insensitive' } },
              { customer: { name: { contains: query, mode: 'insensitive' } } },
              { customer: { email: { contains: query, mode: 'insensitive' } } },
              { customer: { phone: { contains: query } } },
            ],
          }
        : undefined,
      take: 200,
      orderBy: { createdAt: 'desc' },
      include: {
        tier: true,
        customer: { select: { id: true, name: true, email: true, phone: true, status: true, wallet: true } },
      },
    });
  }

  async getMember(id: string) {
    const member = await this.prisma.membershipCard.findFirst({
      where: {
        OR: [{ id }, { membershipId: id }, { serialNumber: id }, { barcodeNumber: id }],
      },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            status: true,
            wallet: true,
          },
        },
        tier: true,
      },
    });
    if (!member) throw new NotFoundException('Membership record not found.');
    const transactions = member.customer.wallet
      ? await this.prisma.loyaltyTransaction.findMany({
          where: { walletId: member.customer.wallet.id },
          orderBy: { createdAt: 'desc' },
          take: 100,
          include: {
            order: { select: { orderNumber: true } },
            redemption: { select: { reward: { select: { code: true, nameEn: true } } } },
          },
        })
      : [];
    return { ...member, transactions };
  }

  async lookupBarcode(barcode: string) {
    const member = await this.prisma.membershipCard.findUnique({
      where: { barcodeNumber: barcode },
      include: {
        customer: { select: { name: true, status: true } },
        tier: { select: { code: true, nameEn: true, nameAr: true } },
      },
    });
    if (!member) throw new NotFoundException('Membership barcode not found.');
    return {
      membershipId: member.membershipId,
      serialNumber: member.serialNumber,
      status: member.status,
      customerStatus: member.customer.status,
      memberName: member.customer.name,
      tier: member.tier,
      expiresAt: member.expiresAt,
    };
  }

  async createForExistingCustomer(dto: CreateMembershipDto, actorId: string) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const [customer, existingCard, tier] = await Promise.all([
          tx.customer.findUnique({ where: { id: dto.customerId } }),
          tx.membershipCard.findUnique({ where: { customerId: dto.customerId } }),
          tx.membershipTier.findFirst({ where: { active: true, code: 'SILVER' } }),
        ]);
        if (!customer || customer.status !== 'ACTIVE') throw new NotFoundException('Active customer not found.');
        if (existingCard) throw new ConflictException('Customer already has a membership card.');
        if (!tier) throw new ConflictException('Membership tiers are not configured.');

        const credentials = generateMembershipCredentials(tier.code);
        const expiresAt = tier.validityDays
          ? new Date(Date.now() + tier.validityDays * 24 * 60 * 60 * 1000)
          : null;
        const card = await tx.membershipCard.create({
          data: {
            customerId: customer.id,
            membershipId: credentials.membershipId,
            serialNumber: credentials.serialNumber,
            barcodeNumber: credentials.barcodeNumber,
            tierId: tier.id,
            expiresAt,
          },
          include: { tier: true },
        });
        await tx.loyaltyWallet.upsert({
          where: { customerId: customer.id },
          create: { customerId: customer.id },
          update: {},
        });
        await this.audit.write(tx, {
          actorId,
          action: 'MEMBERSHIP_CREATED',
          entityType: 'membership',
          entityId: card.id,
          afterData: { customerId: customer.id, membershipId: card.membershipId, tier: tier.code },
          reason: 'Membership created by an administrator for an existing customer.',
        });
        return card;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      this.throwForConcurrency(error, 'Membership creation conflicted. Refresh and retry.');
    }
  }

  async updateStatus(id: string, dto: UpdateMembershipStatusDto, actorId: string) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.membershipCard.findUnique({ where: { id } });
      if (!before) throw new NotFoundException('Membership card not found.');
      const card = await tx.membershipCard.update({
        where: { id },
        data: { status: dto.status },
      });
      await this.audit.write(tx, {
        actorId,
        action: 'MEMBERSHIP_STATUS_CHANGED',
        entityType: 'membership',
        entityId: id,
        beforeData: { status: before.status },
        afterData: { status: card.status },
        reason: dto.reason.trim(),
      });
      return card;
    });
  }

  async reissueCard(id: string, dto: ReissueMembershipDto, actorId: string) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.membershipCard.findUnique({
        where: { id },
        include: { tier: true },
      });
      if (!before) throw new NotFoundException('Membership card not found.');
      const credentials = generateMembershipCredentials(before.tier.code);
      const card = await tx.membershipCard.update({
        where: { id },
        data: {
          serialNumber: credentials.serialNumber,
          barcodeNumber: credentials.barcodeNumber,
          kind: dto.kind,
          physicalIssuedAt: dto.kind === 'PHYSICAL' ? new Date() : before.physicalIssuedAt,
          replacedAt: new Date(),
        },
      });
      await this.audit.write(tx, {
        actorId,
        action: 'MEMBERSHIP_CARD_REISSUED',
        entityType: 'membership',
        entityId: id,
        beforeData: {
          serialNumber: before.serialNumber,
          barcodeNumber: before.barcodeNumber,
          kind: before.kind,
        },
        afterData: {
          serialNumber: card.serialNumber,
          barcodeNumber: card.barcodeNumber,
          kind: card.kind,
        },
        reason: dto.reason.trim(),
      });
      return card;
    });
  }

  async adjustPoints(dto: AdminAdjustPointsDto, actorId: string) {
    if (dto.pointsDelta === 0) throw new BadRequestException('pointsDelta cannot be zero.');
    try {
      return await this.prisma.$transaction(async (tx) => {
        const existing = await tx.loyaltyTransaction.findUnique({
          where: { idempotencyKey: dto.idempotencyKey },
          include: { wallet: { select: { customerId: true } } },
        });
        if (existing) {
          if (
            existing.actorId === actorId &&
            existing.wallet.customerId === dto.customerId &&
            existing.pointsDelta === dto.pointsDelta &&
            existing.reason === dto.reason.trim()
          ) return existing;
          throw new ConflictException('Idempotency key has already been used for a different adjustment.');
        }
        const wallet = await tx.loyaltyWallet.findUnique({ where: { customerId: dto.customerId } });
        if (!wallet) throw new NotFoundException('Customer loyalty wallet not found.');
        if (dto.pointsDelta < 0 && wallet.availablePoints < Math.abs(dto.pointsDelta)) {
          throw new BadRequestException('Adjustment cannot make the points balance negative.');
        }
        const updated = await tx.loyaltyWallet.update({
          where: { id: wallet.id },
          data: {
            availablePoints: { increment: dto.pointsDelta },
            ...(dto.pointsDelta > 0
              ? { totalEarned: { increment: dto.pointsDelta } }
              : { totalRedeemed: { increment: Math.abs(dto.pointsDelta) } }),
          },
        });
        const transaction = await tx.loyaltyTransaction.create({
          data: {
            walletId: wallet.id,
            actorId,
            type: dto.pointsDelta > 0 ? LoyaltyTransactionType.ADMIN_CREDIT : LoyaltyTransactionType.ADMIN_DEBIT,
            pointsDelta: dto.pointsDelta,
            reason: dto.reason.trim(),
            idempotencyKey: dto.idempotencyKey,
          },
        });
        await this.membership.refreshTier(tx, dto.customerId, updated);
        await this.audit.write(tx, {
          actorId,
          action: 'LOYALTY_POINTS_ADJUSTED',
          entityType: 'loyalty_wallet',
          entityId: wallet.id,
          beforeData: { availablePoints: wallet.availablePoints },
          afterData: { availablePoints: updated.availablePoints, pointsDelta: dto.pointsDelta },
          reason: dto.reason.trim(),
        });
        return transaction;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      this.throwForConcurrency(error, 'Points balance changed concurrently. Refresh and retry.');
    }
  }

  getSettings() {
    return this.prisma.loyaltySettings.findUnique({ where: { id: 'default' } });
  }

  async updateSettings(dto: UpdateLoyaltySettingsDto, actorId: string) {
    if (Object.keys(dto).length === 0) throw new BadRequestException('Provide at least one setting to update.');
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.loyaltySettings.findUnique({ where: { id: 'default' } });
      const updated = await tx.loyaltySettings.upsert({
        where: { id: 'default' },
        create: {
          id: 'default',
          spendAmount: dto.spendAmount ?? 10,
          pointsPerSpend: dto.pointsPerSpend ?? 1,
          reviewPoints: dto.reviewPoints ?? 1,
          currency: 'SAR',
        },
        update: dto,
      });
      await this.audit.write(tx, {
        actorId,
        action: 'LOYALTY_SETTINGS_UPDATED',
        entityType: 'loyalty_settings',
        entityId: 'default',
        beforeData: before
          ? { spendAmount: before.spendAmount.toString(), pointsPerSpend: before.pointsPerSpend, reviewPoints: before.reviewPoints }
          : undefined,
        afterData: {
          spendAmount: updated.spendAmount.toString(),
          pointsPerSpend: updated.pointsPerSpend,
          reviewPoints: updated.reviewPoints,
        },
        reason: 'Loyalty earning settings updated.',
      });
      return updated;
    });
  }

  listTiers() {
    return this.prisma.membershipTier.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async updateTier(id: string, dto: UpdateTierDto, actorId: string) {
    if (Object.keys(dto).length === 0) throw new BadRequestException('Provide at least one tier field to update.');
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.membershipTier.findUnique({ where: { id } });
      if (!before) throw new NotFoundException('Membership tier not found.');
      if (dto.active === false && before.code === 'SILVER') {
        throw new ConflictException('The base Silver tier must remain active.');
      }
      if (
        before.code === 'SILVER' &&
        ((dto.minimumLifetimeSpend !== undefined && dto.minimumLifetimeSpend !== 0) ||
          (dto.minimumPoints !== undefined && dto.minimumPoints !== 0) ||
          (dto.sortOrder !== undefined && dto.sortOrder !== 1))
      ) {
        throw new ConflictException('The base Silver tier must keep zero thresholds and its base sort order.');
      }
      const updated = await tx.membershipTier.update({
        where: { id },
        data: {
          nameEn: dto.nameEn,
          nameAr: dto.nameAr,
          minimumLifetimeSpend: dto.minimumLifetimeSpend,
          minimumPoints: dto.minimumPoints,
          validityDays: dto.validityDays,
          sortOrder: dto.sortOrder,
          benefitsEn: dto.benefitsEn,
          benefitsAr: dto.benefitsAr,
          color: dto.color,
          active: dto.active,
        },
      });
      await this.audit.write(tx, {
        actorId,
        action: 'MEMBERSHIP_TIER_UPDATED',
        entityType: 'membership_tier',
        entityId: id,
        beforeData: {
          active: before.active,
          minimumLifetimeSpend: before.minimumLifetimeSpend.toString(),
          minimumPoints: before.minimumPoints,
        },
        afterData: {
          active: updated.active,
          minimumLifetimeSpend: updated.minimumLifetimeSpend.toString(),
          minimumPoints: updated.minimumPoints,
        },
        reason: 'Membership tier settings updated.',
      });
      return updated;
    });
  }

  listRewards() {
    return this.prisma.loyaltyReward.findMany({
      orderBy: [{ createdAt: 'desc' }],
      include: {
        requiredTier: true,
        product: { include: { translations: true } },
      },
    });
  }

  async createReward(dto: CreateRewardDto, actorId: string) {
    this.validateReward(dto);
    return this.prisma.$transaction(async (tx) => {
      const reward = await tx.loyaltyReward.create({
        data: {
          code: dto.code.trim().toUpperCase(),
          type: dto.type,
          nameEn: dto.nameEn.trim(),
          nameAr: dto.nameAr.trim(),
          descriptionEn: dto.descriptionEn?.trim() ?? '',
          descriptionAr: dto.descriptionAr?.trim() ?? '',
          pointsCost: dto.pointsCost,
          discountAmount: dto.type === LoyaltyRewardType.DISCOUNT ? dto.discountAmount : null,
          productId: dto.type === LoyaltyRewardType.FREE_PRODUCT ? dto.productId : null,
          stockQuantity: dto.type === LoyaltyRewardType.FREE_PRODUCT ? dto.stockQuantity : null,
          perCustomerLimit: dto.perCustomerLimit,
          requiredTierId: dto.requiredTierId,
          active: dto.active ?? false,
          startsAt: dto.startsAt ? new Date(dto.startsAt) : new Date(),
          endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
        },
      });
      await this.audit.write(tx, {
        actorId,
        action: 'LOYALTY_REWARD_CREATED',
        entityType: 'loyalty_reward',
        entityId: reward.id,
        afterData: { code: reward.code, type: reward.type, pointsCost: reward.pointsCost, active: reward.active },
        reason: 'Loyalty reward created.',
      });
      return reward;
    });
  }

  async updateReward(id: string, dto: UpdateRewardDto, actorId: string) {
    this.validateReward(dto);
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.loyaltyReward.findUnique({ where: { id } });
      if (!before) throw new NotFoundException('Loyalty reward not found.');
      if (dto.stockQuantity !== undefined && dto.stockQuantity < before.reservedQuantity) {
        throw new ConflictException('Configured reward stock cannot be lower than already reserved stock.');
      }
      if (before.reservedQuantity > 0 && (dto.type !== before.type || dto.productId !== before.productId)) {
        throw new ConflictException('Reward type or product cannot change while redemptions reserve stock.');
      }
      const updated = await tx.loyaltyReward.update({
        where: { id },
        data: {
          code: dto.code.trim().toUpperCase(),
          type: dto.type,
          nameEn: dto.nameEn.trim(),
          nameAr: dto.nameAr.trim(),
          descriptionEn: dto.descriptionEn === undefined ? before.descriptionEn : dto.descriptionEn.trim(),
          descriptionAr: dto.descriptionAr === undefined ? before.descriptionAr : dto.descriptionAr.trim(),
          pointsCost: dto.pointsCost,
          discountAmount: dto.type === LoyaltyRewardType.DISCOUNT ? dto.discountAmount : null,
          productId: dto.type === LoyaltyRewardType.FREE_PRODUCT ? dto.productId : null,
          stockQuantity: dto.type === LoyaltyRewardType.FREE_PRODUCT ? dto.stockQuantity : null,
          perCustomerLimit: dto.perCustomerLimit === undefined ? before.perCustomerLimit : dto.perCustomerLimit,
          requiredTierId: dto.requiredTierId === undefined ? before.requiredTierId : dto.requiredTierId,
          active: dto.active ?? before.active,
          startsAt: dto.startsAt ? new Date(dto.startsAt) : before.startsAt,
          endsAt: dto.endsAt === undefined ? before.endsAt : dto.endsAt ? new Date(dto.endsAt) : null,
        },
      });
      await this.audit.write(tx, {
        actorId,
        action: 'LOYALTY_REWARD_UPDATED',
        entityType: 'loyalty_reward',
        entityId: id,
        beforeData: { pointsCost: before.pointsCost, active: before.active },
        afterData: { pointsCost: updated.pointsCost, active: updated.active },
        reason: 'Loyalty reward updated.',
      });
      return updated;
    });
  }

  async resolveRedemption(id: string, dto: UpdateRedemptionStatusDto, actorId: string) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const redemption = await tx.loyaltyRedemption.findUnique({
          where: { id },
          include: { reward: true, inventory: true },
        });
        if (!redemption) throw new NotFoundException('Loyalty redemption not found.');
        if (redemption.status !== LoyaltyRedemptionStatus.PENDING || redemption.orderId) {
          throw new ConflictException('This redemption is already attached to an order or resolved.');
        }
        if (redemption.reward.type !== LoyaltyRewardType.FREE_PRODUCT) {
          throw new BadRequestException('Discount redemptions are completed with their checkout order.');
        }
        if (dto.status === 'CANCELLED') {
          await this.membership.refundRedemptionPoints(tx, redemption.id, redemption.customerId, redemption.pointsSpent);
          await this.membership.releaseRewardStock(tx, redemption);
        } else {
          if (!redemption.inventory || redemption.inventory.reserved < redemption.quantity || redemption.inventory.onHand < redemption.quantity) {
            throw new ConflictException('Reserved reward inventory is no longer available.');
          }
          const inventory = await tx.inventory.update({
            where: { id: redemption.inventory.id },
            data: {
              onHand: { decrement: redemption.quantity },
              reserved: { decrement: redemption.quantity },
            },
          });
          await tx.loyaltyReward.update({
            where: { id: redemption.rewardId },
            data: {
              stockQuantity: { decrement: redemption.quantity },
              reservedQuantity: { decrement: redemption.quantity },
            },
          });
          await tx.inventoryMovement.create({
            data: {
              inventoryId: inventory.id,
              type: InventoryMovementType.ADJUSTMENT,
              quantity: -redemption.quantity,
              beforeQty: redemption.inventory.onHand,
              afterQty: inventory.onHand,
              reason: `Reward redemption ${redemption.id}: ${dto.reason.trim()}`,
              actorId,
            },
          });
        }
        const updated = await tx.loyaltyRedemption.update({
          where: { id },
          data: {
            status: dto.status === 'COMPLETED'
              ? LoyaltyRedemptionStatus.COMPLETED
              : LoyaltyRedemptionStatus.CANCELLED,
          },
        });
        await this.audit.write(tx, {
          actorId,
          action: dto.status === 'COMPLETED' ? 'REWARD_REDEMPTION_COMPLETED' : 'REWARD_REDEMPTION_CANCELLED',
          entityType: 'loyalty_redemption',
          entityId: id,
          beforeData: { status: redemption.status },
          afterData: { status: updated.status },
          reason: dto.reason.trim(),
        });
        return updated;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      this.throwForConcurrency(error, 'Redemption or reward inventory changed concurrently. Refresh and retry.');
    }
  }

  async listTransactions(limit = 100) {
    return this.prisma.loyaltyTransaction.findMany({
      take: Math.min(Math.max(limit, 1), 500),
      orderBy: { createdAt: 'desc' },
      include: {
        wallet: { include: { customer: { select: { id: true, name: true, email: true, phone: true } } } },
        order: { select: { orderNumber: true } },
      },
    });
  }

  listRedemptions(limit = 100) {
    return this.prisma.loyaltyRedemption.findMany({
      take: Math.min(Math.max(limit, 1), 300),
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { id: true, name: true, email: true, phone: true } },
        reward: { select: { id: true, code: true, type: true, nameEn: true, nameAr: true } },
        order: { select: { orderNumber: true } },
      },
    });
  }

  async report() {
    const [totalMembers, activeMembers, byTier, walletTotals, totalRedemptions] = await Promise.all([
      this.prisma.membershipCard.count(),
      this.prisma.membershipCard.count({ where: { status: MembershipStatus.ACTIVE } }),
      this.prisma.membershipCard.groupBy({
        by: ['tierId'],
        _count: { _all: true },
      }),
      this.prisma.loyaltyWallet.aggregate({
        _sum: { totalEarned: true, totalRedeemed: true, availablePoints: true },
      }),
      this.prisma.loyaltyRedemption.count({ where: { status: LoyaltyRedemptionStatus.COMPLETED } }),
    ]);
    const tierRows = await this.prisma.membershipTier.findMany({
      select: { id: true, code: true, nameEn: true, nameAr: true },
    });
    const tierCounts = Object.fromEntries(
      tierRows.map((tier) => [tier.code, byTier.find((item) => item.tierId === tier.id)?._count._all ?? 0]),
    );
    return {
      totalMembers,
      activeMembers,
      tiers: tierCounts,
      totalPointsIssued: walletTotals._sum.totalEarned ?? 0,
      totalPointsRedeemed: walletTotals._sum.totalRedeemed ?? 0,
      outstandingPoints: walletTotals._sum.availablePoints ?? 0,
      totalRewardsRedeemed: totalRedemptions,
    };
  }

  async listRewardProducts() {
    return this.prisma.product.findMany({
      where: { active: true },
      orderBy: { sku: 'asc' },
      select: { id: true, sku: true, unit: true, translations: { select: { locale: true, name: true } }, inventories: { select: { onHand: true, reserved: true, damaged: true } } },
    });
  }

  private validateReward(dto: CreateRewardDto | UpdateRewardDto) {
    if (dto.type === LoyaltyRewardType.DISCOUNT) {
      if (!dto.discountAmount || dto.discountAmount <= 0 || dto.productId) {
        throw new BadRequestException('Discount rewards need a positive SAR discount and no product.');
      }
    } else if (!dto.productId || dto.stockQuantity === undefined || dto.stockQuantity < 0 || dto.discountAmount) {
      throw new BadRequestException('Free-product rewards need a product and configured stock quantity.');
    }
    if (dto.endsAt && dto.startsAt && new Date(dto.endsAt) <= new Date(dto.startsAt)) {
      throw new BadRequestException('Reward end date must be after its start date.');
    }
  }

  private throwForConcurrency(error: unknown, message: string): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError && ['P2034', 'P2002'].includes(error.code)) {
      throw new ConflictException(message);
    }
    throw error;
  }
}
