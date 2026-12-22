import { Injectable } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type AuditWriter = Prisma.TransactionClient | PrismaService;

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  write(
    writer: AuditWriter,
    entry: {
      actorId: string;
      action: string;
      entityType: string;
      entityId: string;
      beforeData?: Prisma.InputJsonValue;
      afterData?: Prisma.InputJsonValue;
      reason?: string;
    },
  ) {
    return writer.auditLog.create({ data: entry });
  }

  list(limit: number) {
    return this.prisma.auditLog.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { actor: { select: { email: true, displayName: true, role: true } } },
    });
  }
}
