import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';

@Injectable()
export class WarehousesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  list() {
    return this.prisma.warehouse.findMany({
      where: { active: true },
      orderBy: { code: 'asc' },
      include: { _count: { select: { inventories: true } } },
    });
  }

  async create(dto: CreateWarehouseDto, actorId: string) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const warehouse = await tx.warehouse.create({
          data: { code: dto.code.trim().toUpperCase(), name: dto.name.trim() },
        });
        await this.audit.write(tx, {
          actorId,
          action: 'WAREHOUSE_CREATED',
          entityType: 'warehouse',
          entityId: warehouse.id,
          afterData: { code: warehouse.code, name: warehouse.name, active: warehouse.active },
        });
        return warehouse;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A warehouse with this code already exists.');
      }
      throw error;
    }
  }
}
