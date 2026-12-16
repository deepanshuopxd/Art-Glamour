import { Injectable } from '@nestjs/common';
import { assertDatabaseConfigured } from '../../prisma/prisma.helpers';
import { PrismaService } from '../../prisma/prisma.service';
import type { CreateCustomInquiryDto } from './inquiries.dto';

@Injectable()
export class InquiriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCustomInquiryDto) {
    assertDatabaseConfigured(this.prisma);

    const created = await this.prisma.customOrderInquiry.create({
      data: {
        fullName: dto.fullName,
        mobile: dto.mobile,
        craftType: dto.craftType,
        eventDate: dto.eventDate ?? null,
        resinTone: dto.resinTone,
        brief: dto.brief,
      },
      select: {
        id: true,
        craftType: true,
        status: true,
        createdAt: true,
      },
    });

    return {
      inquiry: created,
      message: 'Custom inquiry recorded for studio review.',
    };
  }
}
