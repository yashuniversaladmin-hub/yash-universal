import { BadRequestException } from '@nestjs/common';
import { InventoryMovementType, Locale, VatClass } from '@prisma/client';
import { AuditService } from '../src/audit/audit.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { ProductsService } from '../src/products/products.service';

describe('ProductsService.create', () => {
  const product = {
    id: 'a6a90401-3646-4f38-a153-d71d899529d8',
    sku: 'YU-DRY-101',
    barcode: '6281000010101',
    categoryId: '4a9511fa-20b0-4c8c-90b6-9aa4c2b7511d',
  };
  const dto = {
    sku: ' yu-dry-101 ',
    barcode: '6281000010101',
    categoryId: product.categoryId,
    unit: '2 L bottle',
    vatClass: VatClass.STANDARD,
    translations: [
      { locale: Locale.EN, name: 'Fresh Milk' },
      { locale: Locale.AR, name: 'حليب طازج' },
    ],
    price: { amount: 11.5 },
  };

  function setup(categoryActive = true, warehouseActive = true) {
    const tx = {
      category: { findUnique: jest.fn().mockResolvedValue({ id: dto.categoryId, active: categoryActive }) },
      warehouse: { findUnique: jest.fn().mockResolvedValue({ id: 'a76165c7-99ad-4b69-a953-3423b4c15820', active: warehouseActive }) },
      product: {
        create: jest.fn().mockResolvedValue(product),
        findUniqueOrThrow: jest.fn().mockResolvedValue(product),
      },
      inventory: { create: jest.fn().mockResolvedValue({ id: 'inventory-id' }) },
      inventoryMovement: { create: jest.fn().mockResolvedValue({ id: 'movement-id' }) },
    };
    const prisma = {
      $transaction: jest.fn(async (callback: (transaction: typeof tx) => unknown) => callback(tx)),
    } as unknown as PrismaService;
    const audit = { write: jest.fn().mockResolvedValue(undefined) } as unknown as AuditService;
    return { service: new ProductsService(prisma, audit), tx };
  }

  it('rejects an inactive category before creating a product', async () => {
    const { service, tx } = setup(false);
    await expect(service.create(dto, 'admin-id')).rejects.toThrow(BadRequestException);
    expect(tx.product.create).not.toHaveBeenCalled();
  });

  it('rolls back product creation when the opening-stock warehouse is inactive', async () => {
    const { service, tx } = setup(true, false);
    await expect(service.create({
      ...dto,
      openingInventory: { warehouseId: 'a76165c7-99ad-4b69-a953-3423b4c15820', quantity: 5 },
    }, 'admin-id')).rejects.toThrow(BadRequestException);
    expect(tx.product.create).not.toHaveBeenCalled();
    expect(tx.inventory.create).not.toHaveBeenCalled();
  });

  it('normalizes SKU and records opening stock and its movement in the same transaction', async () => {
    const { service, tx } = setup();
    await service.create({
      ...dto,
      openingInventory: { warehouseId: 'a76165c7-99ad-4b69-a953-3423b4c15820', quantity: 7 },
    }, 'admin-id');
    expect(tx.product.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ sku: 'YU-DRY-101', active: false }),
    }));
    expect(tx.inventory.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ onHand: 7 }),
    }));
    expect(tx.inventoryMovement.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        type: InventoryMovementType.OPENING,
        beforeQty: 0,
        afterQty: 7,
      }),
    }));
  });
});

describe('ProductsService.catalogGet', () => {
  it('returns the active price and sellable stock in the public catalog shape', async () => {
    const activePrice = { amount: '11.50', currency: 'SAR' };
    const product = {
      id: 'a6a90401-3646-4f38-a153-d71d899529d8',
      prices: [activePrice],
      inventories: [
        { onHand: 12, reserved: 2, damaged: 1 },
        { onHand: 4, reserved: 0, damaged: 0 },
      ],
    };
    const prisma = {
      product: { findFirst: jest.fn().mockResolvedValue(product) },
    } as unknown as PrismaService;
    const service = new ProductsService(prisma, {} as AuditService);

    const result = await service.catalogGet(product.id);

    expect(result).toMatchObject({ price: activePrice, stockQty: 13 });
    expect(result).not.toHaveProperty('prices');
    expect(result).not.toHaveProperty('inventories');
  });
});
