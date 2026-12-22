import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { VatClass } from '@prisma/client';
import { CreateProductDto } from '../src/products/dto/create-product.dto';

const validPayload = {
  sku: 'YU-DRY-101',
  barcode: '6281000010101',
  categoryId: '4a9511fa-20b0-4c8c-90b6-9aa4c2b7511d',
  unit: '2 L bottle',
  vatClass: VatClass.STANDARD,
  translations: [
    { locale: 'EN', name: 'Fresh Milk' },
    { locale: 'AR', name: 'حليب طازج' },
  ],
  price: { amount: 11.5 },
};

describe('CreateProductDto validation', () => {
  it('rejects negative price and opening inventory before the service is called', async () => {
    const dto = plainToInstance(CreateProductDto, {
      ...validPayload,
      price: { amount: -1 },
      openingInventory: {
        warehouseId: 'a76165c7-99ad-4b69-a953-3423b4c15820',
        quantity: -2,
      },
    });
    const errors = await validate(dto);
    const properties = errors.flatMap((error) => [
      error.property,
      ...(error.children ?? []).map((child) => `${error.property}.${child.property}`),
    ]);
    expect(properties).toContain('price');
    expect(properties).toContain('openingInventory.quantity');
  });

  it('requires a valid warehouse whenever opening inventory is supplied', async () => {
    const dto = plainToInstance(CreateProductDto, {
      ...validPayload,
      openingInventory: { quantity: 3 },
    });
    const errors = await validate(dto);
    expect(errors.map((error) => error.property)).toContain('openingInventory');
  });
});
