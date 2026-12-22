import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { CustomerAuthGuard } from './customer-auth.guard';
import { AuthenticatedCustomer } from './customer-auth.types';
import { CurrentCustomer } from './current-customer.decorator';
import { CreateProductReviewDto } from './dto/create-product-review.dto';
import { CustomerReviewsService } from './customer-reviews.service';

@ApiTags('customer-reviews')
@Controller('customers/reviews')
@UseGuards(CustomerAuthGuard)
@ApiCookieAuth('customer_access_token')
export class CustomerReviewsController {
  constructor(private readonly reviews: CustomerReviewsService) {}

  @Get('me')
  listMine(@CurrentCustomer() customer: AuthenticatedCustomer) {
    return this.reviews.listMine(customer.sub);
  }

  @Post()
  create(
    @CurrentCustomer() customer: AuthenticatedCustomer,
    @Body() dto: CreateProductReviewDto,
  ) {
    return this.reviews.create(customer.sub, dto);
  }
}
