import { BadRequestException } from '@nestjs/common';
import { AuditService } from '../src/audit/audit.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { InventoryService } from '../src/inventory/inventory.service';

describe('InventoryService.adjust', () => {
  it('rejects reductions that would consume reserved or damaged stock', async () => {
    const tx = {
      product: { findUnique: jest.fn().mockResolvedValue({ id: 'product-id', sku: 'YU-DRY-101' }) },
      warehouse: { findUnique: jest.fn().mockResolvedValue({ id: 'warehouse-id', active: true }) },
      inventory: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'inventory-id',
          onHand: 5,
          reserved: 3,
          damaged: 1,
        }),
        update: jest.fn(),
        create: jest.fn(),
      },
      inventoryMovement: { create: jest.fn() },
    };
    const prisma = {
      $transaction: jest.fn(async (callback: (transaction: typeof tx) => unknown) => callback(tx)),
    } as unknown as PrismaService;
    const audit = { write: jest.fn() } as unknown as AuditService;
    const service = new InventoryService(prisma, audit);

    await expect(service.adjust({
      productId: 'product-id',
      warehouseId: 'warehouse-id',
      quantityDelta: -2,
      reason: 'Correct physical stock count',
    }, 'admin-id')).rejects.toThrow(BadRequestException);
    expect(tx.inventory.update).not.toHaveBeenCalled();
    expect(tx.inventoryMovement.create).not.toHaveBeenCalled();
  });
});
