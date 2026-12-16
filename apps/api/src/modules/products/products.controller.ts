import { Controller, Get, Param, Query } from '@nestjs/common';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import {
  productListQuerySchema,
  productSlugParamSchema,
  type ProductListQueryDto,
} from './products.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  async listProducts(
    @Query(new ZodValidationPipe(productListQuerySchema)) query: ProductListQueryDto,
  ) {
    return this.productsService.findAll(query);
  }

  @Get(':slug')
  async getProductBySlug(
    @Param('slug', new ZodValidationPipe(productSlugParamSchema)) slug: string,
  ) {
    return this.productsService.findBySlug(slug);
  }
}
