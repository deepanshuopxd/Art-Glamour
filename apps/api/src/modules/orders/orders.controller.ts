import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import type { SanitizedAuthUserDto } from '../auth/auth.dto';
import { CurrentUser } from '../auth/decorators/auth.decorators';
import { SessionGuard } from '../auth/guards/session.guard';
import {
  createCancellationRequestSchema,
  orderIdParamSchema,
  type CreateCancellationRequestDto,
} from './orders.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
@UseGuards(SessionGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get('my')
  listMyOrders(@CurrentUser() user: SanitizedAuthUserDto) {
    return this.ordersService.listMyOrders(user);
  }

  @Post(':id/cancellation-request')
  @HttpCode(HttpStatus.CREATED)
  requestCancellation(
    @Param('id', new ZodValidationPipe(orderIdParamSchema)) orderId: string,
    @Body(new ZodValidationPipe(createCancellationRequestSchema))
    dto: CreateCancellationRequestDto,
    @CurrentUser() user: SanitizedAuthUserDto,
    @Req() req: Request,
  ) {
    return this.ordersService.requestCancellation(user, orderId, dto.reason, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
    });
  }
}
