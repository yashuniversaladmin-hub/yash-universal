import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsString, IsUUID, Max, Min, MinLength, MaxLength, NotEquals } from 'class-validator';

export class AdjustInventoryDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  productId!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  warehouseId!: string;

  @ApiProperty({ example: 12, description: 'Signed quantity delta; cannot reduce sellable stock below zero.' })
  @Type(() => Number)
  @IsInt()
  @NotEquals(0)
  @Min(-100000000)
  @Max(100000000)
  quantityDelta!: number;

  @ApiProperty({ minLength: 5, maxLength: 500 })
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  reason!: string;
}
