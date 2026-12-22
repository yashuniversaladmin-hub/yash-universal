import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { AdminRole } from '@prisma/client';
import { ApiBody, ApiConsumes, ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedUser } from '../auth/auth.types';
import { CreateProductDto } from './dto/create-product.dto';
import { ListProductsDto } from './dto/list-products.dto';
import { UpdatePriceDto } from './dto/update-price.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ActivationDto } from './dto/activation.dto';
import { ProductsService } from './products.service';

@ApiTags('catalog')
@Controller('catalog/products')
export class CatalogProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'List active customer-facing products with live prices and stock' })
  list(
    @Query('search') search?: string,
    @Query('categoryId', new ParseUUIDPipe({ optional: true })) categoryId?: string,
  ) {
    return this.productsService.catalogList(search, categoryId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an active customer-facing product' })
  get(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.productsService.catalogGet(id);
  }
}

@ApiTags('products')
@ApiCookieAuth()
@UseGuards(AuthGuard, RolesGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'List products with current price and stock totals' })
  list(@Query() query: ListProductsDto) {
    return this.productsService.list(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product detail, prices and warehouse stock' })
  get(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.productsService.get(id);
  }

  @Post()
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.CATALOG_MANAGER)
  @ApiOperation({ summary: 'Create a product, initial price and optional opening stock atomically' })
  create(@Body() dto: CreateProductDto, @CurrentUser() user: AuthenticatedUser) {
    return this.productsService.create(dto, user.sub);
  }

  @Patch(':id')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.CATALOG_MANAGER)
  @ApiOperation({ summary: 'Update product identity and bilingual copy' })
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdateProductDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.productsService.update(id, dto, user.sub);
  }

  @Patch(':id/activation')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.CATALOG_MANAGER)
  @ApiOperation({ summary: 'Activate or deactivate a product' })
  activation(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: ActivationDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.productsService.setActive(id, dto.active, user.sub);
  }

  @Patch(':id/price')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.CATALOG_MANAGER)
  price(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() dto: UpdatePriceDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.productsService.changePrice(id, dto.amount, user.sub);
  }

  @Post(':id/image')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.CATALOG_MANAGER)
  @UseInterceptors(FileInterceptor('image', {
    storage: memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { image: { type: 'string', format: 'binary' } } } })
  @ApiOperation({ summary: 'Upload a JPEG, PNG or WebP product image (max 5 MB)' })
  image(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.productsService.uploadImage(id, file, user.sub);
  }

  @Delete(':id')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.CATALOG_MANAGER)
  @ApiOperation({ summary: 'Archive a product (soft delete)' })
  delete(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.productsService.setActive(id, false, user.sub, 'PRODUCT_ARCHIVED');
  }
}

