import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { AdminRole } from '@prisma/client';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';
import { InventoryService } from './inventory.service';

@ApiTags('inventory')
@ApiCookieAuth()
@UseGuards(AuthGuard, RolesGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @ApiOperation({ summary: 'List stock by product and warehouse' })
  list(@Query('warehouseId') warehouseId?: string) {
    return this.inventoryService.list(warehouseId);
  }

  @Get('movements')
  @ApiOperation({ summary: 'List stock movement history' })
  movements(
    @Query('productId') productId?: string,
    @Query('warehouseId') warehouseId?: string,
    @Query('limit') limit?: string,
  ) {
    return this.inventoryService.movements(productId, warehouseId, limit);
  }

  @Post('adjustments')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.WAREHOUSE_MANAGER)
  @ApiOperation({ summary: 'Record a reasoned stock adjustment' })
  adjust(@Body() dto: AdjustInventoryDto, @CurrentUser() user: AuthenticatedUser) {
    return this.inventoryService.adjust(dto, user.sub);
  }
}
