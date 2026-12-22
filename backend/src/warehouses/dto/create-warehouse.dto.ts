import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength, Matches } from 'class-validator';

export class CreateWarehouseDto {
  @ApiProperty({ example: 'ABH-01' })
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{2,32}$/)
  code!: string;

  @ApiProperty({ example: 'Central Warehouse — Abha' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;
}
