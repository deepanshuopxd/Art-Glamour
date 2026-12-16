import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { SanitizedAuthUserDto } from '../auth/auth.dto';
import { CurrentUser } from '../auth/decorators/auth.decorators';
import { AdminGuard } from '../auth/guards/session.guard';
import {
  adminCancellationDecisionSchema,
  adminInquiryUpdateSchema,
  adminManualOrderCreateSchema,
  adminManualOrderUpdateSchema,
  adminProductCreateSchema,
  adminProductUpdateSchema,
  adminSignedUploadSchema,
  adminTestimonialCreateSchema,
  adminTestimonialUpdateSchema,
  uuidParamSchema,
  type AdminCancellationDecisionDto,
  type AdminInquiryUpdateDto,
  type AdminManualOrderCreateDto,
  type AdminManualOrderUpdateDto,
  type AdminProductCreateDto,
  type AdminProductUpdateDto,
  type AdminSignedUploadDto,
  type AdminTestimonialCreateDto,
  type AdminTestimonialUpdateDto,
} from './admin.dto';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  getOverview(@CurrentUser() adminUser: SanitizedAuthUserDto) {
    return this.adminService.getOverview(adminUser);
  }

  @Get('products')
  listProducts() {
    return this.adminService.listProductsAndCategories();
  }

  @Post('products')
  @HttpCode(HttpStatus.CREATED)
  createProduct(
    @Body(new ZodValidationPipe(adminProductCreateSchema)) dto: AdminProductCreateDto,
    @CurrentUser() adminUser: SanitizedAuthUserDto,
    @Req() req: Request,
  ) {
    return this.adminService.createProduct(adminUser, dto, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
  }

  @Patch('products/:id')
  updateProduct(
    @Param('id', new ZodValidationPipe(uuidParamSchema)) productId: string,
    @Body(new ZodValidationPipe(adminProductUpdateSchema)) dto: AdminProductUpdateDto,
    @CurrentUser() adminUser: SanitizedAuthUserDto,
    @Req() req: Request,
  ) {
    return this.adminService.updateProduct(adminUser, productId, dto, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
  }

  @Delete('products/:id')
  archiveProduct(
    @Param('id', new ZodValidationPipe(uuidParamSchema)) productId: string,
    @CurrentUser() adminUser: SanitizedAuthUserDto,
    @Req() req: Request,
  ) {
    return this.adminService.archiveProduct(adminUser, productId, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
  }

  @Post('media/signed-upload')
  createSignedUpload(
    @Body(new ZodValidationPipe(adminSignedUploadSchema)) dto: AdminSignedUploadDto,
  ) {
    return this.adminService.createSignedMediaUploadUrl(dto);
  }

  @Get('orders')
  listOrders() {
    return this.adminService.listOrders();
  }

  @Post('orders')
  @HttpCode(HttpStatus.CREATED)
  createManualOrder(
    @Body(new ZodValidationPipe(adminManualOrderCreateSchema)) dto: AdminManualOrderCreateDto,
    @CurrentUser() adminUser: SanitizedAuthUserDto,
    @Req() req: Request,
  ) {
    return this.adminService.createManualOrder(adminUser, dto, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
  }

  @Patch('orders/:id')
  updateOrder(
    @Param('id', new ZodValidationPipe(uuidParamSchema)) orderId: string,
    @Body(new ZodValidationPipe(adminManualOrderUpdateSchema)) dto: AdminManualOrderUpdateDto,
    @CurrentUser() adminUser: SanitizedAuthUserDto,
    @Req() req: Request,
  ) {
    return this.adminService.updateOrder(adminUser, orderId, dto, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
  }

  @Get('cancellations')
  listCancellations() {
    return this.adminService.listCancellations();
  }

  @Post('cancellations/:id/decision')
  @HttpCode(HttpStatus.OK)
  decideCancellation(
    @Param('id', new ZodValidationPipe(uuidParamSchema)) requestId: string,
    @Body(new ZodValidationPipe(adminCancellationDecisionSchema))
    dto: AdminCancellationDecisionDto,
    @CurrentUser() adminUser: SanitizedAuthUserDto,
    @Req() req: Request,
  ) {
    return this.adminService.decideCancellation(adminUser, requestId, dto, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
  }

  @Get('customers')
  listCustomers() {
    return this.adminService.listCustomers();
  }

  @Get('testimonials')
  listTestimonials() {
    return this.adminService.listTestimonials();
  }

  @Post('testimonials')
  @HttpCode(HttpStatus.CREATED)
  createTestimonial(
    @Body(new ZodValidationPipe(adminTestimonialCreateSchema)) dto: AdminTestimonialCreateDto,
    @CurrentUser() adminUser: SanitizedAuthUserDto,
    @Req() req: Request,
  ) {
    return this.adminService.createTestimonial(adminUser, dto, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
  }

  @Patch('testimonials/:id')
  updateTestimonial(
    @Param('id', new ZodValidationPipe(uuidParamSchema)) testimonialId: string,
    @Body(new ZodValidationPipe(adminTestimonialUpdateSchema)) dto: AdminTestimonialUpdateDto,
    @CurrentUser() adminUser: SanitizedAuthUserDto,
    @Req() req: Request,
  ) {
    return this.adminService.updateTestimonial(adminUser, testimonialId, dto, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
  }

  @Delete('testimonials/:id')
  deleteTestimonial(
    @Param('id', new ZodValidationPipe(uuidParamSchema)) testimonialId: string,
    @CurrentUser() adminUser: SanitizedAuthUserDto,
    @Req() req: Request,
  ) {
    return this.adminService.deleteTestimonial(adminUser, testimonialId, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
  }

  @Get('inquiries')
  listInquiries() {
    return this.adminService.listInquiries();
  }

  @Patch('inquiries/:id')
  updateInquiryStatus(
    @Param('id', new ZodValidationPipe(uuidParamSchema)) inquiryId: string,
    @Body(new ZodValidationPipe(adminInquiryUpdateSchema)) dto: AdminInquiryUpdateDto,
    @CurrentUser() adminUser: SanitizedAuthUserDto,
    @Req() req: Request,
  ) {
    return this.adminService.updateInquiryStatus(adminUser, inquiryId, dto, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
  }

  @Get('audit-logs')
  listAuditLogs() {
    return this.adminService.listAuditLogs();
  }
}
