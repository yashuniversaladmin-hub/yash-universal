import { ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { IsPgUuid } from '../../shared/uuid.validation';
import { CreateCategoryDto } from './create-category.dto';

export class UpdateCategoryDto extends PartialType(OmitType(CreateCategoryDto, ['parentId'] as const)) {
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsPgUuid()
  parentId?: string | null;
}
