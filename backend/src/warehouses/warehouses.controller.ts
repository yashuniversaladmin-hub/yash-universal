import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AdminRole } from '@prisma/client';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { WarehousesService } from './warehouses.service';

@ApiTags('warehouses')
@ApiCookieAuth()
@UseGuards(AuthGuard, RolesGuard)
@Controller('warehouses')
export class WarehousesController {
  constructor(private readonly warehousesService: WarehousesService) {}

  @Get()
  @ApiOperation({ summary: 'List warehouses' })
  list() {
    return this.warehousesService.list();
  }

  @Post()
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.WAREHOUSE_MANAGER)
  @ApiOperation({ summary: 'Create a warehouse location' })
  create(@Body() dto: CreateWarehouseDto, @CurrentUser() user: AuthenticatedUser) {
    return this.warehousesService.create(dto, user.sub);
  }
}
