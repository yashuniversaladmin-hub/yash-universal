import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { VatClass } from '@prisma/client';
import { TranslationDto } from '../../shared/translation.dto';
import { IsPgUuid } from '../../shared/uuid.validation';

export class OpeningInventoryDto {
  @ApiProperty({ format: 'uuid' })
  @IsPgUuid()
  warehouseId!: string;

  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  @Max(100000000)
  quantity!: number;
}

export class InitialPriceDto {
  @ApiProperty({ minimum: 0, maximum: 99999999.99, example: 11.5 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  amount!: number;
}

export class CreateProductDto {
  @ApiProperty({ example: 'YU-DRY-101' })
  @IsString()
  @Matches(/^[A-Za-z0-9][A-Za-z0-9._-]{1,63}$/)
  sku!: string;

  @ApiProperty({ example: '6281000010101' })
  @IsString()
  @Matches(/^[A-Za-z0-9-]{4,64}$/)
  barcode!: string;

  @ApiProperty({ format: 'uuid' })
  @IsPgUuid()
  categoryId!: string;

  @ApiProperty({ example: '2 L Bottle' })
  @IsString()
  @MinLength(1)
  @MaxLength(40)
  unit!: string;

  @ApiProperty({ enum: VatClass, default: VatClass.STANDARD })
  @IsEnum(VatClass)
  vatClass!: VatClass;

  @ApiProperty({ type: [TranslationDto] })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(2)
  @ValidateNested({ each: true })
  @Type(() => TranslationDto)
  translations!: TranslationDto[];

  @ApiProperty({ type: InitialPriceDto })
  @ValidateNested()
  @Type(() => InitialPriceDto)
  price!: InitialPriceDto;

  @ApiPropertyOptional({ type: OpeningInventoryDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => OpeningInventoryDto)
  openingInventory?: OpeningInventoryDto;
}
