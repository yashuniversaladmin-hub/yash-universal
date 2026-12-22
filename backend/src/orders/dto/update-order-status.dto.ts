import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CustomerOrderStatus, OrderPaymentStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: CustomerOrderStatus })
  @IsEnum(CustomerOrderStatus)
  status!: CustomerOrderStatus;

  @ApiPropertyOptional({ enum: OrderPaymentStatus })
  @IsOptional()
  @IsEnum(OrderPaymentStatus)
  paymentStatus?: OrderPaymentStatus;

  @ApiProperty({ minLength: 5, maxLength: 500 })
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  reason!: string;
}
