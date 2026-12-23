import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InventoryMovementType, Prisma, VatClass } from '@prisma/client';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { requireBilingualTranslations } from '../shared/translations.validation';
import { CreateProductDto } from './dto/create-product.dto';
import { ListProductsDto } from './dto/list-products.dto';
import { UpdateProductDto } from './dto/update-product.dto';

const productInclude = {
  translations: true,
  category: { include: { translations: true } },
  prices: { where: { active: true }, orderBy: { startsAt: 'desc' as const }, take: 1 },
  inventories: { include: { warehouse: true } },
} satisfies Prisma.ProductInclude;

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async catalogList(search?: string, categoryId?: string) {
    const term = search?.trim();
    const now = new Date();
    const products = await this.prisma.product.findMany({
      where: {
        active: true,
        category: { active: true },
        ...(categoryId ? { categoryId } : {}),
        ...(term
          ? {
              OR: [
                { sku: { contains: term, mode: 'insensitive' } },
                { barcode: { contains: term, mode: 'insensitive' } },
                { translations: { some: { name: { contains: term, mode: 'insensitive' } } } },
              ],
            }
          : {}),
      },
      include: {
        translations: true,
        category: { include: { translations: true } },
        prices: {
          where: {
            active: true,
            startsAt: { lte: now },
            OR: [{ endsAt: null }, { endsAt: { gt: now } }],
          },
          orderBy: { startsAt: 'desc' },
          take: 1,
        },
        inventories: {
          where: { warehouse: { active: true } },
          select: { onHand: true, reserved: true, damaged: true },
        },
      },
      orderBy: [{ createdAt: 'desc' }, { sku: 'asc' }],
    });
    return products
      .filter((product) => product.prices.length > 0)
      .map((product) => {
        const stockQty = product.inventories.reduce(
          (total, inventory) => total + Math.max(0, inventory.onHand - inventory.reserved - inventory.damaged),
          0,
        );
        return {
          id: product.id,
          sku: product.sku,
          barcode: product.barcode,
          unit: product.unit,
          imageUrl: product.imageUrl,
          vatClass: product.vatClass,
          vatRate: product.vatRate,
          category: product.category,
          translations: product.translations,
          price: product.prices[0],
          stockQty,
        };
      });
  }

  async catalogGet(id: string) {
    const now = new Date();
    const product = await this.prisma.product.findFirst({
      where: { id, active: true, category: { active: true } },
      include: {
        translations: true,
        category: { include: { translations: true } },
        prices: {
          where: {
            active: true,
            startsAt: { lte: now },
            OR: [{ endsAt: null }, { endsAt: { gt: now } }],
          },
          orderBy: { startsAt: 'desc' },
          take: 1,
        },
        inventories: {
          where: { warehouse: { active: true } },
          select: { onHand: true, reserved: true, damaged: true },
        },
      },
    });
    if (!product || product.prices.length === 0) throw new NotFoundException('Product not found.');
    const { prices, inventories, ...productData } = product;
    return {
      ...productData,
      price: prices[0],
      stockQty: inventories.reduce(
        (total, inventory) => total + Math.max(0, inventory.onHand - inventory.reserved - inventory.damaged),
        0,
      ),
    };
  }

  async list(query: ListProductsDto) {
    const search = query.search?.trim();
    const where: Prisma.ProductWhereInput = {
      ...(query.active === undefined ? {} : { active: query.active }),
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(search
        ? {
            OR: [
              { sku: { contains: search, mode: 'insensitive' } },
              { barcode: { contains: search, mode: 'insensitive' } },
              { translations: { some: { name: { contains: search, mode: 'insensitive' } } } },
            ],
          }
        : {}),
    };
    const [products, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        include: productInclude,
        orderBy: [{ createdAt: 'desc' }, { sku: 'asc' }],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data: products.map((product) => this.withCurrentPrice(product)),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async get(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        ...productInclude,
        prices: { orderBy: { startsAt: 'desc' } },
      },
    });
    if (!product) throw new NotFoundException('Product not found.');
    return product;
  }

  async create(dto: CreateProductDto, actorId: string) {
    requireBilingualTranslations(dto.translations);
    const sku = dto.sku.trim().toUpperCase();
    const barcode = dto.barcode.trim().toUpperCase();
    const vatRate = dto.vatClass === VatClass.STANDARD ? new Prisma.Decimal(15) : new Prisma.Decimal(0);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const category = await tx.category.findUnique({ where: { id: dto.categoryId } });
        if (!category || !category.active) {
          throw new BadRequestException('Select an active category.');
        }

        if (dto.openingInventory) {
          const warehouse = await tx.warehouse.findUnique({
            where: { id: dto.openingInventory.warehouseId },
          });
          if (!warehouse || !warehouse.active) {
            throw new BadRequestException('Select an active warehouse for opening stock.');
          }
        }

        const product = await tx.product.create({
          data: {
            sku,
            barcode,
            categoryId: dto.categoryId,
            unit: dto.unit.trim(),
            vatClass: dto.vatClass,
            vatRate,
            active: false,
            translations: { create: dto.translations },
            prices: { create: { amount: new Prisma.Decimal(dto.price.amount), currency: 'SAR' } },
          },
        });

        if (dto.openingInventory) {
          const quantity = dto.openingInventory.quantity;
          const inventory = await tx.inventory.create({
            data: {
              productId: product.id,
              warehouseId: dto.openingInventory.warehouseId,
              onHand: quantity,
            },
          });
          await tx.inventoryMovement.create({
            data: {
              inventoryId: inventory.id,
              type: InventoryMovementType.OPENING,
              quantity,
              beforeQty: 0,
              afterQty: quantity,
              reason: 'Opening inventory recorded at product creation.',
              actorId,
            },
          });
        }

        await this.audit.write(tx, {
          actorId,
          action: 'PRODUCT_CREATED',
          entityType: 'product',
          entityId: product.id,
          afterData: {
            sku: product.sku,
            barcode: product.barcode,
            categoryId: product.categoryId,
            unit: product.unit,
            vatClass: product.vatClass,
            priceSar: dto.price.amount,
            openingQuantity: dto.openingInventory?.quantity ?? null,
            active: false,
            translations: dto.translations.map(({ locale, name }) => ({ locale, name })),
          },
        });

        return tx.product.findUniqueOrThrow({
          where: { id: product.id },
          include: productInclude,
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      this.throwForConstraint(error);
      throw error;
    }
  }

  async update(id: string, dto: UpdateProductDto, actorId: string) {
    if (Object.keys(dto).length === 0) throw new BadRequestException('Provide at least one product field to update.');
    if (dto.translations) requireBilingualTranslations(dto.translations);

    const updateData: Prisma.ProductUpdateInput = {
      sku: dto.sku?.trim().toUpperCase(),
      barcode: dto.barcode?.trim().toUpperCase(),
      unit: dto.unit?.trim(),
      ...(dto.categoryId ? { category: { connect: { id: dto.categoryId } } } : {}),
      ...(dto.vatClass
        ? {
            vatClass: dto.vatClass,
            vatRate: dto.vatClass === VatClass.STANDARD ? new Prisma.Decimal(15) : new Prisma.Decimal(0),
          }
        : {}),
      ...(dto.translations
        ? {
            translations: {
              upsert: dto.translations.map((translation) => ({
                where: {
                  productId_locale: { productId: id, locale: translation.locale },
                },
                create: translation,
                update: {
                  name: translation.name,
                  description: translation.description,
                },
              })),
            },
          }
        : {}),
    };

    try {
      return await this.prisma.$transaction(async (tx) => {
        const before = await tx.product.findUnique({
          where: { id },
          include: productInclude,
        });
        if (!before) throw new NotFoundException('Product not found.');
        if (dto.categoryId) {
          const category = await tx.category.findUnique({ where: { id: dto.categoryId } });
          if (!category || !category.active) throw new BadRequestException('Select an active category.');
        }
        const product = await tx.product.update({
          where: { id },
          data: updateData,
          include: productInclude,
        });
        await this.audit.write(tx, {
          actorId,
          action: 'PRODUCT_UPDATED',
          entityType: 'product',
          entityId: id,
          beforeData: {
            sku: before.sku,
            barcode: before.barcode,
            categoryId: before.categoryId,
            unit: before.unit,
            vatClass: before.vatClass,
            translations: before.translations.map(({ locale, name }) => ({ locale, name })),
          },
          afterData: {
            sku: product.sku,
            barcode: product.barcode,
            categoryId: product.categoryId,
            unit: product.unit,
            vatClass: product.vatClass,
            translations: product.translations.map(({ locale, name }) => ({ locale, name })),
          },
        });
        return product;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      this.throwForConstraint(error);
      throw error;
    }
  }

  async changePrice(id: string, amount: number, actorId: string) {
    const now = new Date();
    try {
      return await this.prisma.$transaction(async (tx) => {
        const before = await tx.product.findUnique({
          where: { id },
          include: { prices: { where: { active: true }, orderBy: { startsAt: 'desc' }, take: 1 } },
        });
        if (!before) throw new NotFoundException('Product not found.');
        await tx.productPrice.updateMany({
          where: { productId: id, active: true },
          data: { active: false, endsAt: now },
        });
        const price = await tx.productPrice.create({
          data: { productId: id, amount: new Prisma.Decimal(amount), currency: 'SAR', startsAt: now },
        });
        await this.audit.write(tx, {
          actorId,
          action: 'PRODUCT_PRICE_CHANGED',
          entityType: 'product',
          entityId: id,
          beforeData: { priceSar: before.prices[0]?.amount.toString() ?? null },
          afterData: { priceSar: price.amount.toString() },
        });
        return price;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      this.throwForConstraint(error);
      throw error;
    }
  }

  async setActive(id: string, active: boolean, actorId: string, action?: string) {
    if (typeof active !== 'boolean') throw new BadRequestException('active must be a boolean.');
    try {
      return await this.prisma.$transaction(async (tx) => {
        const before = await tx.product.findUnique({
          where: { id },
          include: productInclude,
        });
        if (!before) throw new NotFoundException('Product not found.');
        if (active) {
          const category = await tx.category.findUnique({ where: { id: before.categoryId } });
          const currentPrice = before.prices.find((price) => price.active);
          if (!category?.active || !currentPrice) {
            throw new BadRequestException('Product needs an active category and current price before activation.');
          }
        }
        const product = await tx.product.update({ where: { id }, data: { active } });
        await this.audit.write(tx, {
          actorId,
          action: action ?? (active ? 'PRODUCT_ACTIVATED' : 'PRODUCT_DEACTIVATED'),
          entityType: 'product',
          entityId: id,
          beforeData: { active: before.active },
          afterData: { active: product.active },
        });
        return { id: product.id, active: product.active };
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      this.throwForConstraint(error);
      throw error;
    }
  }

  async uploadImage(id: string, file: Express.Multer.File | undefined, actorId: string) {
    if (!file?.buffer?.length) throw new BadRequestException('Choose an image file to upload.');
    if (file.size > 5 * 1024 * 1024) throw new BadRequestException('Image must be 5 MB or smaller.');
    const detected = this.detectImageType(file.buffer);
    if (!detected) throw new BadRequestException('Only JPEG, PNG and WebP image files are accepted.');

    const before = await this.get(id);
    const filename = `${randomUUID()}.${detected.extension}`;
    const directory = resolve(process.cwd(), process.env.UPLOADS_DIR ?? 'uploads');
    const filePath = resolve(directory, filename);
    if (!filePath.startsWith(`${directory}\\`) && !filePath.startsWith(`${directory}/`)) {
      throw new BadRequestException('Invalid upload destination.');
    }
    await mkdir(directory, { recursive: true });
    await writeFile(filePath, file.buffer, { flag: 'wx' });

    try {
      const product = await this.prisma.$transaction(async (tx) => {
        const updated = await tx.product.update({
          where: { id },
          data: { imageUrl: `/uploads/${filename}` },
        });
        await this.audit.write(tx, {
          actorId,
          action: 'PRODUCT_IMAGE_UPLOADED',
          entityType: 'product',
          entityId: id,
          beforeData: { imageUrl: before.imageUrl },
          afterData: { imageUrl: updated.imageUrl },
        });
        return updated;
      });
      return { imageUrl: product.imageUrl };
    } catch (error) {
      await unlink(filePath).catch((cleanupError: NodeJS.ErrnoException) => {
        if (cleanupError.code !== 'ENOENT') throw cleanupError;
      });
      throw error;
    }
  }

  private withCurrentPrice<T extends { prices: Array<{ amount: Prisma.Decimal }> }>(product: T) {
    const { prices, ...fields } = product;
    return { ...fields, currentPrice: prices[0] ?? null };
  }

  private detectImageType(buffer: Buffer): { extension: string } | null {
    if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return { extension: 'jpg' };
    }
    if (
      buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    ) {
      return { extension: 'png' };
    }
    if (
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    ) {
      return { extension: 'webp' };
    }
    return null;
  }

  private throwForConstraint(error: unknown): void {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new ConflictException('SKU or barcode is already assigned to another product.');
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      throw new ConflictException('A referenced category or warehouse does not exist.');
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
      throw new ConflictException('Product data changed concurrently. Refresh and retry.');
    }
  }
}
