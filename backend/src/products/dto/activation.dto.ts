import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class ActivationDto {
  @ApiProperty()
  @IsBoolean()
  active!: boolean;
}
