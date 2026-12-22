import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AdminRole } from '@prisma/client';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ActivationDto } from '../products/dto/activation.dto';

@ApiTags('catalog')
@Controller('catalog/categories')
export class PublicCategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'List active customer-facing categories' })
  list() {
    return this.categoriesService.listPublic();
  }
}

@ApiTags('categories')
@ApiCookieAuth()
@UseGuards(AuthGuard, RolesGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'List categories and bilingual labels' })
  list() {
    return this.categoriesService.list();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get category details' })
  get(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.categoriesService.get(id);
  }

  @Post()
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.CATALOG_MANAGER)
  @ApiOperation({ summary: 'Create a category' })
  create(@Body() dto: CreateCategoryDto, @CurrentUser() user: AuthenticatedUser) {
    return this.categoriesService.create(dto, user.sub);
  }

  @Patch(':id')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.CATALOG_MANAGER)
  @ApiOperation({ summary: 'Update a category' })
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateCategoryDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.categoriesService.update(id, dto, user.sub);
  }

  @Patch(':id/activation')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.CATALOG_MANAGER)
  @ApiOperation({ summary: 'Activate or deactivate a category' })
  activation(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: ActivationDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.categoriesService.setActive(id, dto.active, user.sub);
  }

  @Delete(':id')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.CATALOG_MANAGER)
  @ApiOperation({ summary: 'Deactivate a category without deleting history' })
  deactivate(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.categoriesService.deactivate(id, user.sub);
  }
}
