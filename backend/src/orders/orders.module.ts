import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { MembershipModule } from '../membership/membership.module';
import { AdminOrdersController, CustomerOrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [AuditModule, MembershipModule],
  controllers: [CustomerOrdersController, AdminOrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
