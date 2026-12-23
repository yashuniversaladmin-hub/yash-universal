import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminRole, CustomerOrderStatus } from '@prisma/client';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CustomerAuthGuard } from '../customers/customer-auth.guard';
import { AuthenticatedCustomer } from '../customers/customer-auth.types';
import { CurrentCustomer } from '../customers/current-customer.decorator';
import { PgUuidPipe } from '../shared/uuid.validation';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrdersService } from './orders.service';

@ApiTags('customer-orders')
@Controller('orders')
@UseGuards(CustomerAuthGuard)
@ApiCookieAuth('customer_access_token')
export class CustomerOrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Create an order using server-validated prices and reserved inventory' })
  create(
    @CurrentCustomer() customer: AuthenticatedCustomer,
    @Body() dto: CreateOrderDto,
  ) {
    return this.orders.create(customer.sub, dto);
  }

  @Get()
  list(@CurrentCustomer() customer: AuthenticatedCustomer) {
    return this.orders.listMine(customer.sub);
  }

  @Get(':id')
  get(
    @CurrentCustomer() customer: AuthenticatedCustomer,
    @Param('id', PgUuidPipe) id: string,
  ) {
    return this.orders.getMine(customer.sub, id);
  }

  @Post(':id/cancel')
  cancel(
    @CurrentCustomer() customer: AuthenticatedCustomer,
    @Param('id', PgUuidPipe) id: string,
  ) {
    return this.orders.cancelMine(customer.sub, id);
  }
}

@ApiTags('admin-orders')
@Controller('admin/orders')
@UseGuards(AuthGuard, RolesGuard)
@ApiCookieAuth('access_token')
export class AdminOrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.WAREHOUSE_MANAGER, AdminRole.CATALOG_MANAGER)
  list(
    @Query('status', new ParseEnumPipe(CustomerOrderStatus, { optional: true })) status?: CustomerOrderStatus,
  ) {
    return this.orders.listAdmin(status);
  }

  @Get(':id')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.WAREHOUSE_MANAGER, AdminRole.CATALOG_MANAGER)
  get(@Param('id', PgUuidPipe) id: string) {
    return this.orders.getAdmin(id);
  }

  @Post(':id/status')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.WAREHOUSE_MANAGER)
  update(
    @Param('id', PgUuidPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.orders.updateAdmin(id, dto, user.sub);
  }
}
