import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AdminRole } from '@prisma/client';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuditService } from './audit.service';

@ApiTags('audit')
@ApiCookieAuth()
@UseGuards(AuthGuard, RolesGuard)
@Roles(AdminRole.SUPER_ADMIN)
@Controller('audit-logs')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @ApiOperation({ summary: 'List audit records (Super Admin only)' })
  list(@Query('limit') limit?: string) {
    const parsed = Number(limit ?? 100);
    return this.auditService.list(Number.isInteger(parsed) ? Math.min(Math.max(parsed, 1), 500) : 100);
  }
}
