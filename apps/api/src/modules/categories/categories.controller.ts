import { Controller, Get, Param } from '@nestjs/common';
import { z } from 'zod';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { CategoriesService } from './categories.service';

const slugParamSchema = z
  .string()
  .trim()
  .min(2)
  .max(100)
  .regex(/^[a-z0-9-]+$/, 'Invalid category slug');

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  async listCategories() {
    const items = await this.categoriesService.findAllActive();
    return { items };
  }

  @Get(':slug')
  async getCategoryBySlug(
    @Param('slug', new ZodValidationPipe(slugParamSchema)) slug: string,
  ) {
    return this.categoriesService.findBySlug(slug);
  }
}
