import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AuditModule } from '../audit/audit.module';
import { CatalogProductsController, ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  imports: [AuthModule, AuditModule],
  controllers: [ProductsController, CatalogProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
