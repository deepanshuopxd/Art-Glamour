import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { assertDatabaseConfigured } from '../../prisma/prisma.helpers';
import { PrismaService } from '../../prisma/prisma.service';
import type { SanitizedAuthUserDto } from '../auth/auth.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async listMyOrders(user: SanitizedAuthUserDto) {
    assertDatabaseConfigured(this.prisma);
    const normalizedEmail = user.email.toLowerCase();

    const orders = await this.prisma.order.findMany({
      where: {
        OR: [{ userId: user.id }, { customerEmail: normalizedEmail }],
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        orderNumber: true,
        customerEmail: true,
        customerName: true,
        productId: true,
        productSummary: true,
        totalPaise: true,
        currency: true,
        status: true,
        estimatedDeliveryAt: true,
        customerNotes: true,
        createdAt: true,
        updatedAt: true,
        product: {
          select: { slug: true, title: true },
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            fromStatus: true,
            toStatus: true,
            note: true,
            createdAt: true,
          },
        },
        cancellationRequests: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            reason: true,
            status: true,
            decisionReason: true,
            reviewedAt: true,
            createdAt: true,
          },
        },
      },
    });

    return { items: orders };
  }

  async requestCancellation(
    user: SanitizedAuthUserDto,
    orderId: string,
    reason: string,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    assertDatabaseConfigured(this.prisma);
    const normalizedEmail = user.email.toLowerCase();

    const order = await this.prisma.order.findFirst({
      where: {
        id: orderId,
        OR: [{ userId: user.id }, { customerEmail: normalizedEmail }],
      },
      include: {
        cancellationRequests: {
          where: { status: 'PENDING' },
          take: 1,
        },
      },
    });

    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Order not found for your Gmail account.',
      });
    }

    if (order.status === 'CANCELLED' || order.status === 'DELIVERED') {
      throw new ConflictException({
        code: 'ORDER_NOT_CANCELLABLE',
        message: `Cannot request cancellation when order status is ${order.status}.`,
      });
    }

    if (order.cancellationRequests.length > 0) {
      throw new ConflictException({
        code: 'CANCELLATION_ALREADY_PENDING',
        message: 'A cancellation request is already pending owner review for this order.',
      });
    }

    const requestId = randomUUID();
    const [created] = await this.prisma.$transaction([
      this.prisma.cancellationRequest.create({
        data: {
          id: requestId,
          orderId: order.id,
          userId: user.id,
          reason,
          status: 'PENDING',
        },
        select: {
          id: true,
          orderId: true,
          reason: true,
          status: true,
          decisionReason: true,
          reviewedAt: true,
          createdAt: true,
        },
      }),
      this.prisma.auditLog.create({
        data: {
          actorUserId: user.id,
          actorRole: user.role,
          action: 'CUSTOMER_CANCELLATION_REQUESTED',
          resourceType: 'CancellationRequest',
          resourceId: requestId,
          metadata: { orderId: order.id, orderNumber: order.orderNumber },
          ipAddress: meta.ipAddress ?? null,
          userAgent: meta.userAgent ?? null,
        },
      }),
    ]);

    return { request: created };
  }
}
