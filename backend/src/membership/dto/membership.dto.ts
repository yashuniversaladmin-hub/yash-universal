import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LoyaltyRewardType, MembershipStatus } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  IsDateString,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { IsPgUuid } from '../../shared/uuid.validation';

const toOptionalNumber = ({ value }: { value: unknown }) =>
  value === null || value === undefined || value === '' ? value : Number(value);

export class RedeemRewardDto {
  @ApiProperty()
  @IsPgUuid()
  rewardId!: string;

  @ApiProperty({ minLength: 12, maxLength: 120 })
  @IsString()
  @MinLength(12)
  @MaxLength(120)
  idempotencyKey!: string;
}

export class AdminAdjustPointsDto {
  @ApiProperty()
  @IsPgUuid()
  customerId!: string;

  @ApiProperty({ description: 'Positive to add points, negative to deduct.' })
  @Type(() => Number)
  @IsInt()
  @Min(-1000000)
  @Max(1000000)
  pointsDelta!: number;

  @ApiProperty({ minLength: 12, maxLength: 120 })
  @IsString()
  @MinLength(12)
  @MaxLength(120)
  idempotencyKey!: string;

  @ApiProperty({ minLength: 5, maxLength: 500 })
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  reason!: string;
}

export class UpdateMembershipStatusDto {
  @ApiProperty({ enum: MembershipStatus })
  @IsEnum(MembershipStatus)
  status!: MembershipStatus;

  @ApiProperty({ minLength: 5, maxLength: 500 })
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  reason!: string;
}

export class CreateMembershipDto {
  @ApiProperty()
  @IsPgUuid()
  customerId!: string;
}

export class UpdateTierDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  nameEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  nameAr?: string;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  minimumLifetimeSpend?: number;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minimumPoints?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(1)
  validityDays?: number | null;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  benefitsEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  benefitsAr?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(7)
  color?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}

export class UpdateRedemptionStatusDto {
  @ApiProperty({ enum: ['COMPLETED', 'CANCELLED'] })
  @IsIn(['COMPLETED', 'CANCELLED'])
  status!: 'COMPLETED' | 'CANCELLED';

  @ApiProperty({ minLength: 5, maxLength: 500 })
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  reason!: string;
}

export class ReissueMembershipDto {
  @ApiProperty({ enum: ['DIGITAL', 'PHYSICAL'] })
  @IsIn(['DIGITAL', 'PHYSICAL'])
  kind!: 'DIGITAL' | 'PHYSICAL';

  @ApiProperty({ minLength: 5, maxLength: 500 })
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  reason!: string;
}

export class UpdateLoyaltySettingsDto {
  @ApiPropertyOptional({ minimum: 0.01 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  spendAmount?: number;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  pointsPerSpend?: number;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  reviewPoints?: number;
}

export class CreateRewardDto {
  @ApiProperty({ maxLength: 64 })
  @IsString()
  @MinLength(3)
  @MaxLength(64)
  code!: string;

  @ApiProperty({ enum: LoyaltyRewardType })
  @IsEnum(LoyaltyRewardType)
  type!: LoyaltyRewardType;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  nameEn!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  nameAr!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descriptionEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descriptionAr?: string;

  @ApiProperty({ minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pointsCost!: number;

  @ApiPropertyOptional({ minimum: 0.01 })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  discountAmount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsPgUuid()
  productId?: string;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(0)
  stockQuantity?: number;

  @ApiPropertyOptional({ minimum: 1 })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(1)
  perCustomerLimit?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsPgUuid()
  requiredTierId?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startsAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endsAt?: string | null;
}

export class UpdateRewardDto extends CreateRewardDto {}
