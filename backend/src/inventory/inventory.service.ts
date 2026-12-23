import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InventoryMovementType, Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { isPgUuid } from '../shared/uuid.validation';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';

@Injectable()
export class InventoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  list(warehouseId?: string) {
    if (warehouseId && !isPgUuid(warehouseId)) throw new BadRequestException('warehouseId must be a UUID.');
    return this.prisma.inventory.findMany({
      where: warehouseId ? { warehouseId } : undefined,
      orderBy: [{ warehouse: { code: 'asc' } }, { product: { sku: 'asc' } }],
      include: {
        warehouse: true,
        product: { include: { translations: true } },
      },
    });
  }

  movements(productId?: string, warehouseId?: string, limit?: string) {
    if (productId && !isPgUuid(productId)) throw new BadRequestException('productId must be a UUID.');
    if (warehouseId && !isPgUuid(warehouseId)) throw new BadRequestException('warehouseId must be a UUID.');
    const parsedLimit = limit === undefined ? 100 : Number(limit);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 500) {
      throw new BadRequestException('limit must be an integer from 1 to 500.');
    }
    return this.prisma.inventoryMovement.findMany({
      where: {
        ...(productId || warehouseId
          ? {
              inventory: {
                ...(productId ? { productId } : {}),
                ...(warehouseId ? { warehouseId } : {}),
              },
            }
          : {}),
      },
      take: parsedLimit,
      orderBy: { createdAt: 'desc' },
      include: {
        inventory: {
          include: {
            product: { select: { sku: true, translations: true } },
            warehouse: { select: { code: true, name: true } },
          },
        },
      },
    });
  }

  async adjust(dto: AdjustInventoryDto, actorId: string) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const [product, warehouse, existing] = await Promise.all([
          tx.product.findUnique({ where: { id: dto.productId }, select: { id: true, sku: true } }),
          tx.warehouse.findUnique({ where: { id: dto.warehouseId }, select: { id: true, active: true } }),
          tx.inventory.findUnique({
            where: {
              productId_warehouseId: {
                productId: dto.productId,
                warehouseId: dto.warehouseId,
              },
            },
          }),
        ]);
        if (!product) throw new NotFoundException('Product not found.');
        if (!warehouse?.active) throw new BadRequestException('Select an active warehouse.');

        const beforeQty = existing?.onHand ?? 0;
        const afterQty = beforeQty + dto.quantityDelta;
        if (afterQty < 0) throw new BadRequestException('Adjustment would make on-hand stock negative.');
        if (afterQty < (existing?.reserved ?? 0) + (existing?.damaged ?? 0)) {
          throw new BadRequestException('On-hand stock cannot be lower than reserved plus damaged units.');
        }

        const inventory = existing
          ? await tx.inventory.update({
              where: { id: existing.id },
              data: { onHand: afterQty },
            })
          : await tx.inventory.create({
              data: { productId: product.id, warehouseId: warehouse.id, onHand: afterQty },
            });
        await tx.inventoryMovement.create({
          data: {
            inventoryId: inventory.id,
            type: InventoryMovementType.ADJUSTMENT,
            quantity: dto.quantityDelta,
            beforeQty,
            afterQty,
            reason: dto.reason.trim(),
            actorId,
          },
        });
        await this.audit.write(tx, {
          actorId,
          action: 'INVENTORY_ADJUSTED',
          entityType: 'inventory',
          entityId: inventory.id,
          beforeData: { sku: product.sku, warehouseId: warehouse.id, onHand: beforeQty },
          afterData: { sku: product.sku, warehouseId: warehouse.id, onHand: afterQty },
          reason: dto.reason.trim(),
        });
        return inventory;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Stock changed concurrently. Refresh the inventory and retry.');
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Stock was created concurrently. Refresh the inventory and retry.');
      }
      throw error;
    }
  }
}
