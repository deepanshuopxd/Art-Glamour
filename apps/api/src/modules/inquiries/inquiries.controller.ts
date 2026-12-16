import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { createCustomInquirySchema, type CreateCustomInquiryDto } from './inquiries.dto';
import { InquiriesService } from './inquiries.service';

@Controller('custom-inquiries')
export class InquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createInquiry(
    @Body(new ZodValidationPipe(createCustomInquirySchema)) dto: CreateCustomInquiryDto,
  ) {
    return this.inquiriesService.create(dto);
  }
}
