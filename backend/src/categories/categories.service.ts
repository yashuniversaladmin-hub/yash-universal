import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { requireBilingualTranslations } from '../shared/translations.validation';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  listPublic() {
    return this.prisma.category.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: {
        translations: true,
        _count: { select: { products: { where: { active: true } }, children: true } },
      },
    });
  }

  list() {
    return this.prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: {
        translations: true,
        _count: { select: { products: true, children: true } },
      },
    });
  }

  async get(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { translations: true, _count: { select: { products: true } } },
    });
    if (!category) throw new NotFoundException('Category not found.');
    return category;
  }

  async create(dto: CreateCategoryDto, actorId: string) {
    requireBilingualTranslations(dto.translations);
    try {
      return await this.prisma.$transaction(async (tx) => {
        if (dto.parentId) {
          const parent = await tx.category.findUnique({ where: { id: dto.parentId } });
          if (!parent?.active) throw new BadRequestException('Select an active parent category.');
        }
        const category = await tx.category.create({
          data: {
            slug: dto.slug.trim().toLowerCase(),
            parentId: dto.parentId,
            sortOrder: dto.sortOrder ?? 0,
            translations: { create: dto.translations },
          },
          include: { translations: true },
        });
        await this.audit.write(tx, {
          actorId,
          action: 'CATEGORY_CREATED',
          entityType: 'category',
          entityId: category.id,
          afterData: {
            slug: category.slug,
            active: category.active,
            parentId: category.parentId,
            sortOrder: category.sortOrder,
            translations: category.translations.map(({ locale, name }) => ({ locale, name })),
          },
        });
        return category;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      this.throwForDatabaseConflict(error);
      throw error;
    }
  }

  async update(id: string, dto: UpdateCategoryDto, actorId: string) {
    if (Object.keys(dto).length === 0) throw new BadRequestException('Provide at least one category field to update.');
    if (dto.translations) requireBilingualTranslations(dto.translations);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const before = await tx.category.findUnique({
          where: { id },
          include: { translations: true },
        });
        if (!before) throw new NotFoundException('Category not found.');
        if (dto.parentId) await this.ensureValidParent(tx, id, dto.parentId);
        const category = await tx.category.update({
          where: { id },
          data: {
            slug: dto.slug?.trim().toLowerCase(),
            parentId: dto.parentId,
            sortOrder: dto.sortOrder,
            ...(dto.translations
              ? {
                  translations: {
                    upsert: dto.translations.map((translation) => ({
                      where: {
                        categoryId_locale: { categoryId: id, locale: translation.locale },
                      },
                      create: translation,
                      update: { name: translation.name },
                    })),
                  },
                }
              : {}),
          },
          include: { translations: true },
        });
        await this.audit.write(tx, {
          actorId,
          action: 'CATEGORY_UPDATED',
          entityType: 'category',
          entityId: id,
          beforeData: {
            slug: before.slug,
            active: before.active,
            parentId: before.parentId,
            sortOrder: before.sortOrder,
            translations: before.translations.map(({ locale, name }) => ({ locale, name })),
          },
          afterData: {
            slug: category.slug,
            active: category.active,
            parentId: category.parentId,
            sortOrder: category.sortOrder,
            translations: category.translations.map(({ locale, name }) => ({ locale, name })),
          },
        });
        return category;
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      this.throwForDatabaseConflict(error);
      throw error;
    }
  }

  async deactivate(id: string, actorId: string) {
    return this.setActive(id, false, actorId);
  }

  async setActive(id: string, active: boolean, actorId: string) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const before = await tx.category.findUnique({ where: { id } });
        if (!before) throw new NotFoundException('Category not found.');
        if (!active) {
          const [activeProducts, activeChildren] = await Promise.all([
            tx.product.count({ where: { categoryId: id, active: true } }),
            tx.category.count({ where: { parentId: id, active: true } }),
          ]);
          if (activeProducts) {
            throw new ConflictException('Deactivate or move active products before deactivating this category.');
          }
          if (activeChildren) {
            throw new ConflictException('Deactivate child categories before deactivating this category.');
          }
        }
        if (active && before.parentId) {
          const parent = await tx.category.findUnique({ where: { id: before.parentId } });
          if (!parent?.active) throw new BadRequestException('Activate the parent category first.');
        }
        const category = await tx.category.update({ where: { id }, data: { active } });
        await this.audit.write(tx, {
          actorId,
          action: active ? 'CATEGORY_ACTIVATED' : 'CATEGORY_DEACTIVATED',
          entityType: 'category',
          entityId: id,
          beforeData: { active: before.active },
          afterData: { active: category.active },
        });
        return { id: category.id, active: category.active };
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      this.throwForDatabaseConflict(error);
      throw error;
    }
  }

  private async ensureValidParent(tx: Prisma.TransactionClient, categoryId: string, parentId: string) {
    if (categoryId === parentId) throw new BadRequestException('A category cannot be its own parent.');
    const visited = new Set<string>();
    let currentId: string | null = parentId;
    while (currentId) {
      if (currentId === categoryId || visited.has(currentId)) {
        throw new BadRequestException('Category hierarchy cannot contain a cycle.');
      }
      visited.add(currentId);
      const current: { id: string; parentId: string | null; active: boolean } | null =
        await tx.category.findUnique({
          where: { id: currentId },
          select: { id: true, parentId: true, active: true },
        });
      if (!current) throw new BadRequestException('Parent category does not exist.');
      if (!current.active) throw new BadRequestException('Parent category must be active.');
      currentId = current.parentId;
    }
  }

  private throwForDatabaseConflict(error: unknown): void {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new ConflictException('A category with this slug already exists.');
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      throw new ConflictException('The selected parent category does not exist.');
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
      throw new ConflictException('Category hierarchy changed concurrently. Refresh and retry.');
    }
  }
}
