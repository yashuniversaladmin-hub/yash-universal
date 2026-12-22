import { Module } from '@nestjs/common';
import { CustomersController } from './customers.controller';
import { CustomerAuthGuard } from './customer-auth.guard';
import { CustomersService } from './customers.service';
import { CustomerReviewsController } from './customer-reviews.controller';
import { CustomerReviewsService } from './customer-reviews.service';
import { MembershipModule } from '../membership/membership.module';

@Module({
  imports: [MembershipModule],
  controllers: [CustomersController, CustomerReviewsController],
  providers: [CustomersService, CustomerAuthGuard, CustomerReviewsService],
  exports: [CustomerAuthGuard, CustomersService],
})
export class CustomersModule {}
