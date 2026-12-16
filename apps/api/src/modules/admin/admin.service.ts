import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { randomBytes, randomUUID } from 'node:crypto';
import path from 'node:path';
import { assertDatabaseConfigured } from '../../prisma/prisma.helpers';
import { CatalogCacheService } from '../../prisma/catalog-cache.service';
import { PrismaService } from '../../prisma/prisma.service';
import type { SanitizedAuthUserDto } from '../auth/auth.dto';
import { SupabaseStorageService } from '../storage/supabase-storage.service';
import {
  ALLOWED_MEDIA_EXTENSIONS,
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

function toSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: SupabaseStorageService,
    private readonly catalogCache: CatalogCacheService,
  ) {}

  async getOverview(adminUser: SanitizedAuthUserDto) {
    if (!this.prisma.isConfigured) {
      return {
        adminEmail: adminUser.email,
        databaseConfigured: false,
        metrics: {
          totalOrders: 0,
          pendingOrders: 0,
          pendingCancellations: 0,
          productCount: 0,
          confirmedSalesPaise: 0,
        },
      };
    }

    const [
      totalOrders,
      pendingOrders,
      pendingCancellations,
      productCount,
      confirmedAggregate,
    ] = await this.prisma.$transaction([
      this.prisma.order.count(),
      this.prisma.order.count({
        where: {
          status: {
            in: [
              'ORDER_PLACED',
              'ORDER_CONFIRMED',
              'IN_PRODUCTION',
              'READY_FOR_DISPATCH',
              'SHIPPED',
            ],
          },
        },
      }),
      this.prisma.cancellationRequest.count({ where: { status: 'PENDING' } }),
      this.prisma.product.count({ where: { deletedAt: null } }),
      this.prisma.order.aggregate({
        where: { status: { not: 'CANCELLED' } },
        _sum: { totalPaise: true },
      }),
    ]);

    return {
      adminEmail: adminUser.email,
      databaseConfigured: true,
      metrics: {
        totalOrders,
        pendingOrders,
        pendingCancellations,
        productCount,
        confirmedSalesPaise: confirmedAggregate._sum.totalPaise ?? 0,
      },
    };
  }

  async listProductsAndCategories() {
    assertDatabaseConfigured(this.prisma);
    const [categories, products] = await this.prisma.$transaction([
      this.prisma.category.findMany({
        where: { deletedAt: null },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        select: { id: true, name: true, slug: true, isActive: true },
      }),
      this.prisma.product.findMany({
        where: { deletedAt: null },
        orderBy: [{ releaseOrder: 'desc' }, { updatedAt: 'desc' }],
        include: {
          category: { select: { id: true, name: true, slug: true } },
          media: {
            orderBy: { sortOrder: 'asc' },
            select: { id: true, url: true, isPrimary: true },
          },
        },
      }),
    ]);

    return {
      categories,
      items: products.map((p) => {
        const primary = p.media.find((m) => m.isPrimary) ?? p.media[0];
        const galleryUrls = p.media
          .filter((m) => (primary ? m.id !== primary.id : !m.isPrimary))
          .map((m) => m.url);
        return {
          id: p.id,
          slug: p.slug,
          sku: p.sku,
          title: p.title,
          categoryId: p.categoryId,
          categoryName: p.category.name,
          categorySlug: p.category.slug,
          basePricePaise: p.basePricePaise,
          availability: p.availability,
          customizable: p.customizable,
          craftWindow: p.craftWindow,
          shortDescription: p.shortDescription,
          fullDescription: p.fullDescription,
          primaryImageUrl: primary?.url ?? '/images/products/resin-varmala-bridal-frame.jpg',
          galleryUrls,
          status: p.status,
          isFeatured: p.isFeatured,
          isBestSeller: p.isBestSeller,
          isNewArrival: p.isNewArrival,
          highlights: Array.isArray(p.highlights) ? p.highlights : [],
          careInstructions: Array.isArray(p.careInstructions) ? p.careInstructions : [],
          updatedAt: p.updatedAt,
        };
      }),
    };
  }

  async createProduct(
    adminUser: SanitizedAuthUserDto,
    dto: AdminProductCreateDto,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    assertDatabaseConfigured(this.prisma);

    const category = await this.prisma.category.findFirst({
      where: { id: dto.categoryId, deletedAt: null },
    });
    if (!category) {
      throw new BadRequestException({
        code: 'INVALID_CATEGORY',
        message: 'Selected product category was not found.',
      });
    }

    const suffix = randomBytes(2).toString('hex');
    const slug = `${toSlug(dto.title) || 'resin-piece'}-${suffix}`;
    const sku = `AG-${suffix.toUpperCase()}-${Date.now().toString().slice(-4)}`;

    const productId = randomUUID();
    const [created] = await this.prisma.$transaction([
      this.prisma.product.create({
        data: {
          id: productId,
          categoryId: dto.categoryId,
          title: dto.title,
          slug,
          sku,
          shortDescription: dto.shortDescription,
          fullDescription: dto.fullDescription,
          highlights: dto.highlights ?? ['Handcrafted by Art Glamour Studio'],
          careInstructions: dto.careInstructions ?? ['Wipe gently with a soft dry microfiber cloth'],
          basePricePaise: dto.basePricePaise,
          availability: dto.availability,
          customizable: dto.customizable,
          craftWindow: dto.craftWindow,
          status: dto.status,
          isFeatured: dto.isFeatured,
          isBestSeller: dto.isBestSeller,
          isNewArrival: dto.isNewArrival,
          media: {
            create: [
              {
                type: 'IMAGE',
                url: dto.primaryImageUrl,
                altText: dto.title,
                sortOrder: 0,
                isPrimary: true,
              },
              ...(dto.galleryUrls ?? [])
                .filter((u) => u && u !== dto.primaryImageUrl)
                .map((url, idx) => ({
                  type: 'IMAGE' as const,
                  url,
                  altText: `${dto.title} — View ${idx + 2}`,
                  sortOrder: idx + 1,
                  isPrimary: false,
                })),
            ],
          },
          variants: {
            create: {
              label: 'Standard Studio Edition',
              sku: `${sku}-STD`,
              priceDeltaPaise: 0,
              isActive: true,
              sortOrder: 0,
            },
          },
        },
        include: {
          category: { select: { name: true, slug: true } },
          media: { where: { isPrimary: true }, take: 1, select: { url: true } },
        },
      }),
      this.prisma.auditLog.create({
        data: {
          actorUserId: adminUser.id,
          actorRole: adminUser.role,
          action: 'ADMIN_PRODUCT_CREATED',
          resourceType: 'Product',
          resourceId: productId,
          metadata: { title: dto.title, basePricePaise: dto.basePricePaise },
          ipAddress: meta.ipAddress ?? null,
          userAgent: meta.userAgent ?? null,
        },
      }),
    ]);

    this.catalogCache.invalidate();
    return { product: created };
  }

  async updateProduct(
    adminUser: SanitizedAuthUserDto,
    productId: string,
    dto: AdminProductUpdateDto,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    assertDatabaseConfigured(this.prisma);

    const existing = await this.prisma.product.findFirst({
      where: { id: productId, deletedAt: null },
      include: { media: { where: { isPrimary: true }, take: 1 } },
    });
    if (!existing) {
      throw new NotFoundException({
        code: 'PRODUCT_NOT_FOUND',
        message: 'Product not found.',
      });
    }

    if (dto.categoryId) {
      const cat = await this.prisma.category.findFirst({
        where: { id: dto.categoryId, deletedAt: null },
      });
      if (!cat) {
        throw new BadRequestException({
          code: 'INVALID_CATEGORY',
          message: 'Selected product category was not found.',
        });
      }
    }

    const nextTitle = dto.title ?? existing.title;
    const nextPricePaise = dto.basePricePaise ?? existing.basePricePaise;
    const nextStatus = dto.status ?? existing.status;

    const updateProductOp = this.prisma.product.update({
      where: { id: productId },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
        ...(dto.basePricePaise !== undefined ? { basePricePaise: dto.basePricePaise } : {}),
        ...(dto.availability !== undefined ? { availability: dto.availability } : {}),
        ...(dto.customizable !== undefined ? { customizable: dto.customizable } : {}),
        ...(dto.craftWindow !== undefined ? { craftWindow: dto.craftWindow } : {}),
        ...(dto.shortDescription !== undefined ? { shortDescription: dto.shortDescription } : {}),
        ...(dto.fullDescription !== undefined ? { fullDescription: dto.fullDescription } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
        ...(dto.isBestSeller !== undefined ? { isBestSeller: dto.isBestSeller } : {}),
        ...(dto.isNewArrival !== undefined ? { isNewArrival: dto.isNewArrival } : {}),
        ...(dto.highlights !== undefined ? { highlights: dto.highlights } : {}),
        ...(dto.careInstructions !== undefined ? { careInstructions: dto.careInstructions } : {}),
      },
      include: {
        category: { select: { name: true, slug: true } },
        media: { where: { isPrimary: true }, take: 1, select: { url: true } },
      },
    });

    const auditLogOp = this.prisma.auditLog.create({
      data: {
        actorUserId: adminUser.id,
        actorRole: adminUser.role,
        action: 'ADMIN_PRODUCT_UPDATED',
        resourceType: 'Product',
        resourceId: productId,
        metadata: {
          previousPricePaise: existing.basePricePaise,
          newPricePaise: nextPricePaise,
          status: nextStatus,
        },
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
      },
    });

    const txOps: Prisma.PrismaPromise<unknown>[] = [updateProductOp];

    if (dto.primaryImageUrl !== undefined) {
      txOps.push(
        existing.media[0]
          ? this.prisma.productMedia.update({
              where: { id: existing.media[0].id },
              data: { url: dto.primaryImageUrl, altText: nextTitle },
            })
          : this.prisma.productMedia.create({
              data: {
                productId,
                type: 'IMAGE',
                url: dto.primaryImageUrl,
                altText: nextTitle,
                sortOrder: 0,
                isPrimary: true,
              },
            }),
      );
    }

    if (dto.galleryUrls !== undefined) {
      txOps.push(
        this.prisma.productMedia.deleteMany({
          where: { productId, isPrimary: false },
        }),
      );
      const secondaryUrls = dto.galleryUrls.filter(
        (u) => u && u !== (dto.primaryImageUrl ?? existing.media[0]?.url),
      );
      if (secondaryUrls.length > 0) {
        txOps.push(
          this.prisma.productMedia.createMany({
            data: secondaryUrls.map((url, idx) => ({
              productId,
              type: 'IMAGE',
              url,
              altText: `${nextTitle} — View ${idx + 2}`,
              sortOrder: idx + 1,
              isPrimary: false,
            })),
          }),
        );
      }
    }

    txOps.push(auditLogOp);
    const [updated] = await this.prisma.$transaction(txOps);

    this.catalogCache.invalidate();
    return { product: updated as Awaited<typeof updateProductOp> };
  }

  async archiveProduct(
    adminUser: SanitizedAuthUserDto,
    productId: string,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    assertDatabaseConfigured(this.prisma);

    const existing = await this.prisma.product.findFirst({
      where: { id: productId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException({
        code: 'PRODUCT_NOT_FOUND',
        message: 'Product not found.',
      });
    }

    await this.prisma.$transaction([
      this.prisma.product.update({
        where: { id: productId },
        data: { status: 'ARCHIVED', deletedAt: new Date() },
      }),
      this.prisma.auditLog.create({
        data: {
          actorUserId: adminUser.id,
          actorRole: adminUser.role,
          action: 'ADMIN_PRODUCT_ARCHIVED',
          resourceType: 'Product',
          resourceId: productId,
          ipAddress: meta.ipAddress ?? null,
          userAgent: meta.userAgent ?? null,
        },
      }),
    ]);

    this.catalogCache.invalidate();
    return { archived: true, id: productId };
  }

  async createSignedMediaUploadUrl(dto: AdminSignedUploadDto) {
    if (!this.storage.isConfigured) {
      throw new ServiceUnavailableException({
        code: 'STORAGE_UNCONFIGURED',
        message: 'Supabase Storage secret key is not configured.',
      });
    }
    const base = path.basename(dto.fileName);
    const stemRaw = base.includes('.') ? base.slice(0, base.lastIndexOf('.')) : base;
    const safeStem =
      stemRaw
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 60) || 'studio-asset';
    const canonicalExt = ALLOWED_MEDIA_EXTENSIONS[dto.contentType][0];
    const objectPath = `studio-products/${Date.now()}-${randomUUID().slice(0, 8)}-${safeStem}.${canonicalExt}`;
    return this.storage.createSignedMediaUploadUrl(objectPath);
  }

  async listOrders() {
    assertDatabaseConfigured(this.prisma);

    const [items, registeredAccounts] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { id: true, title: true, slug: true } },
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
        },
      }),
      this.prisma.user.findMany({
        where: { deletedAt: null, isActive: true },
        orderBy: { email: 'asc' },
        select: { id: true, email: true, name: true },
      }),
    ]);

    return { items, registeredAccounts };
  }

  async createManualOrder(
    adminUser: SanitizedAuthUserDto,
    dto: AdminManualOrderCreateDto,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    assertDatabaseConfigured(this.prisma);

    const existingOrderNumber = await this.prisma.order.findUnique({
      where: { orderNumber: dto.orderNumber },
    });
    if (existingOrderNumber) {
      throw new ConflictException({
        code: 'DUPLICATE_ORDER_ID',
        message: `Order ID "${dto.orderNumber}" already exists. Please use a unique Order ID.`,
      });
    }

    if (dto.productId) {
      const product = await this.prisma.product.findFirst({
        where: { id: dto.productId, deletedAt: null },
      });
      if (!product) {
        throw new BadRequestException({
          code: 'INVALID_PRODUCT',
          message: 'Referenced catalog product was not found.',
        });
      }
    }

    const matchedCustomer = await this.prisma.user.findFirst({
      where: { email: dto.customerEmail, deletedAt: null, isActive: true },
      select: { id: true, email: true, name: true },
    });

    if (!matchedCustomer) {
      throw new BadRequestException({
        code: 'CUSTOMER_ACCOUNT_NOT_FOUND',
        message: `No registered customer account found for ${dto.customerEmail}. Ask the customer to sign in with Google on Art Glamour first.`,
      });
    }

    const orderId = randomUUID();
    const [created] = await this.prisma.$transaction([
      this.prisma.order.create({
        data: {
          id: orderId,
          orderNumber: dto.orderNumber,
          userId: matchedCustomer.id,
          customerEmail: dto.customerEmail,
          customerName: dto.customerName ?? matchedCustomer.name ?? null,
          productId: dto.productId ?? null,
          productSummary: dto.productSummary,
          totalPaise: dto.totalPaise,
          currency: 'INR',
          status: dto.status,
          estimatedDeliveryAt: dto.estimatedDeliveryAt
            ? new Date(dto.estimatedDeliveryAt)
            : null,
          customerNotes: dto.customerNotes ?? null,
          internalAdminNotes: dto.internalAdminNotes ?? null,
          createdByAdminId: adminUser.id,
          statusHistory: {
            create: {
              fromStatus: null,
              toStatus: dto.status,
              note: 'Order created by studio owner',
              changedByUserId: adminUser.id,
            },
          },
        },
      }),
      this.prisma.auditLog.create({
        data: {
          actorUserId: adminUser.id,
          actorRole: adminUser.role,
          action: 'ADMIN_MANUAL_ORDER_CREATED',
          resourceType: 'Order',
          resourceId: orderId,
          metadata: {
            orderNumber: dto.orderNumber,
            customerEmail: dto.customerEmail,
            totalPaise: dto.totalPaise,
          },
          ipAddress: meta.ipAddress ?? null,
          userAgent: meta.userAgent ?? null,
        },
      }),
    ]);

    return { order: created };
  }

  async updateOrder(
    adminUser: SanitizedAuthUserDto,
    orderId: string,
    dto: AdminManualOrderUpdateDto,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    assertDatabaseConfigured(this.prisma);

    const existing = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!existing) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Order not found.',
      });
    }

    const nextStatus = dto.status ?? existing.status;
    const prevEtaStr = existing.estimatedDeliveryAt
      ? existing.estimatedDeliveryAt.toISOString().slice(0, 10)
      : null;
    const nextEtaStr =
      dto.estimatedDeliveryAt !== undefined
        ? dto.estimatedDeliveryAt
          ? new Date(dto.estimatedDeliveryAt).toISOString().slice(0, 10)
          : null
        : prevEtaStr;
    const etaChanged = dto.estimatedDeliveryAt !== undefined && nextEtaStr !== prevEtaStr;
    const statusChanged = Boolean(dto.status && dto.status !== existing.status);

    const updateOrderOp = this.prisma.order.update({
      where: { id: orderId },
      data: {
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.totalPaise !== undefined ? { totalPaise: dto.totalPaise } : {}),
        ...(dto.estimatedDeliveryAt !== undefined
          ? {
              estimatedDeliveryAt: dto.estimatedDeliveryAt
                ? new Date(dto.estimatedDeliveryAt)
                : null,
            }
          : {}),
        ...(dto.customerNotes !== undefined ? { customerNotes: dto.customerNotes } : {}),
        ...(dto.internalAdminNotes !== undefined
          ? { internalAdminNotes: dto.internalAdminNotes }
          : {}),
      },
    });

    const historyParts: string[] = [];
    if (etaChanged) {
      historyParts.push(
        `[ETA: ${prevEtaStr ?? 'Not scheduled'} → ${nextEtaStr ?? 'Cleared'}]`,
      );
    }
    const reasonText = dto.etaReason?.trim() || dto.statusNote?.trim();
    if (reasonText) {
      historyParts.push(reasonText);
    } else if (etaChanged && !statusChanged) {
      historyParts.push('Delivery estimate updated by studio owner');
    } else if (statusChanged) {
      historyParts.push('Updated by studio owner');
    }

    const auditLogOp = this.prisma.auditLog.create({
      data: {
        actorUserId: adminUser.id,
        actorRole: adminUser.role,
        action: etaChanged && !statusChanged ? 'ADMIN_ORDER_ETA_UPDATED' : 'ADMIN_ORDER_UPDATED',
        resourceType: 'Order',
        resourceId: orderId,
        metadata: {
          orderNumber: existing.orderNumber,
          previousStatus: existing.status,
          newStatus: nextStatus,
          previousEstimatedDeliveryAt: prevEtaStr,
          newEstimatedDeliveryAt: nextEtaStr,
          etaReason: dto.etaReason ?? null,
        },
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
      },
    });

    const recordHistory = statusChanged || etaChanged || Boolean(reasonText);
    const [updated] = recordHistory
      ? await this.prisma.$transaction([
          updateOrderOp,
          this.prisma.orderStatusHistory.create({
            data: {
              orderId,
              fromStatus: existing.status,
              toStatus: nextStatus,
              note: historyParts.join(' — ') || 'Updated by studio owner',
              changedByUserId: adminUser.id,
            },
          }),
          auditLogOp,
        ])
      : await this.prisma.$transaction([updateOrderOp, auditLogOp]);

    return { order: updated };
  }

  async listCancellations() {
    assertDatabaseConfigured(this.prisma);

    const items = await this.prisma.cancellationRequest.findMany({
      orderBy: [{ createdAt: 'desc' }],
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            customerEmail: true,
            customerName: true,
            productSummary: true,
            totalPaise: true,
            status: true,
          },
        },
        customer: {
          select: { id: true, email: true, name: true },
        },
      },
    });

    return { items };
  }

  async decideCancellation(
    adminUser: SanitizedAuthUserDto,
    requestId: string,
    dto: AdminCancellationDecisionDto,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    assertDatabaseConfigured(this.prisma);

    const reqRecord = await this.prisma.cancellationRequest.findUnique({
      where: { id: requestId },
      include: { order: true },
    });

    if (!reqRecord) {
      throw new NotFoundException({
        code: 'CANCELLATION_REQUEST_NOT_FOUND',
        message: 'Cancellation request not found.',
      });
    }

    if (reqRecord.status !== 'PENDING') {
      throw new ConflictException({
        code: 'CANCELLATION_ALREADY_DECIDED',
        message: `Cancellation request has already been ${reqRecord.status.toLowerCase()}.`,
      });
    }

    const reqUpdateOp = this.prisma.cancellationRequest.update({
      where: { id: requestId },
      data: {
        status: dto.decision,
        reviewedByAdminId: adminUser.id,
        decisionReason: dto.decisionReason,
        reviewedAt: new Date(),
      },
    });

    const auditLogOp = this.prisma.auditLog.create({
      data: {
        actorUserId: adminUser.id,
        actorRole: adminUser.role,
        action:
          dto.decision === 'APPROVED'
            ? 'ADMIN_CANCELLATION_APPROVED'
            : 'ADMIN_CANCELLATION_REJECTED',
        resourceType: 'CancellationRequest',
        resourceId: requestId,
        metadata: {
          orderId: reqRecord.orderId,
          orderNumber: reqRecord.order.orderNumber,
          decisionReason: dto.decisionReason,
        },
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
      },
    });

    const [updatedReq] =
      dto.decision === 'APPROVED' && reqRecord.order.status !== 'CANCELLED'
        ? await this.prisma.$transaction([
            reqUpdateOp,
            this.prisma.order.update({
              where: { id: reqRecord.orderId },
              data: { status: 'CANCELLED' },
            }),
            this.prisma.orderStatusHistory.create({
              data: {
                orderId: reqRecord.orderId,
                fromStatus: reqRecord.order.status,
                toStatus: 'CANCELLED',
                note: `Cancellation approved by owner: ${dto.decisionReason}`,
                changedByUserId: adminUser.id,
              },
            }),
            auditLogOp,
          ])
        : await this.prisma.$transaction([reqUpdateOp, auditLogOp]);

    return { request: updatedReq };
  }

  async listCustomers() {
    assertDatabaseConfigured(this.prisma);

    const rows = await this.prisma.user.findMany({
      where: { deletedAt: null },
      orderBy: [{ createdAt: 'desc' }],
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
        orders: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            orderNumber: true,
            productSummary: true,
            totalPaise: true,
            status: true,
            estimatedDeliveryAt: true,
            createdAt: true,
          },
        },
      },
    });

    return {
      items: rows.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        isActive: u.isActive,
        createdAt: u.createdAt,
        orderCount: u.orders.length,
        activeOrderCount: u.orders.filter(
          (o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED',
        ).length,
        deliveredOrderCount: u.orders.filter((o) => o.status === 'DELIVERED').length,
        totalSpendPaise: u.orders
          .filter((o) => o.status !== 'CANCELLED')
          .reduce((sum, o) => sum + o.totalPaise, 0),
        orders: u.orders,
      })),
    };
  }

  async listTestimonials() {
    assertDatabaseConfigured(this.prisma);

    const items = await this.prisma.testimonial.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      include: {
        product: { select: { id: true, title: true, slug: true } },
      },
    });

    return { items };
  }

  async createTestimonial(
    adminUser: SanitizedAuthUserDto,
    dto: AdminTestimonialCreateDto,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    assertDatabaseConfigured(this.prisma);

    const testimonialId = randomUUID();
    const [created] = await this.prisma.$transaction([
      this.prisma.testimonial.create({
        data: {
          id: testimonialId,
          customerName: dto.customerName,
          location: dto.location ?? null,
          productId: dto.productId ?? null,
          quote: dto.quote,
          mediaUrl: dto.mediaUrl ?? null,
          mediaType: dto.mediaType,
          rating: dto.rating,
          isPublished: dto.isPublished,
          sortOrder: dto.sortOrder,
        },
        include: {
          product: { select: { id: true, title: true, slug: true } },
        },
      }),
      this.prisma.auditLog.create({
        data: {
          actorUserId: adminUser.id,
          actorRole: adminUser.role,
          action: 'ADMIN_TESTIMONIAL_CREATED',
          resourceType: 'Testimonial',
          resourceId: testimonialId,
          metadata: { mediaType: dto.mediaType, isPublished: dto.isPublished },
          ipAddress: meta.ipAddress ?? null,
          userAgent: meta.userAgent ?? null,
        },
      }),
    ]);

    this.catalogCache.invalidate();
    return { item: created };
  }

  async updateTestimonial(
    adminUser: SanitizedAuthUserDto,
    testimonialId: string,
    dto: AdminTestimonialUpdateDto,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    assertDatabaseConfigured(this.prisma);

    const existing = await this.prisma.testimonial.findUnique({ where: { id: testimonialId } });
    if (!existing) {
      throw new NotFoundException({
        code: 'SHOWCASE_ITEM_NOT_FOUND',
        message: 'Studio showcase story/video not found.',
      });
    }

    const [updated] = await this.prisma.$transaction([
      this.prisma.testimonial.update({
        where: { id: testimonialId },
        data: {
          ...(dto.customerName !== undefined ? { customerName: dto.customerName } : {}),
          ...(dto.location !== undefined ? { location: dto.location } : {}),
          ...(dto.productId !== undefined ? { productId: dto.productId } : {}),
          ...(dto.quote !== undefined ? { quote: dto.quote } : {}),
          ...(dto.mediaUrl !== undefined ? { mediaUrl: dto.mediaUrl } : {}),
          ...(dto.mediaType !== undefined ? { mediaType: dto.mediaType } : {}),
          ...(dto.rating !== undefined ? { rating: dto.rating } : {}),
          ...(dto.isPublished !== undefined ? { isPublished: dto.isPublished } : {}),
          ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
        },
        include: {
          product: { select: { id: true, title: true, slug: true } },
        },
      }),
      this.prisma.auditLog.create({
        data: {
          actorUserId: adminUser.id,
          actorRole: adminUser.role,
          action: 'ADMIN_TESTIMONIAL_UPDATED',
          resourceType: 'Testimonial',
          resourceId: testimonialId,
          metadata: { isPublished: dto.isPublished ?? existing.isPublished },
          ipAddress: meta.ipAddress ?? null,
          userAgent: meta.userAgent ?? null,
        },
      }),
    ]);

    this.catalogCache.invalidate();
    return { item: updated };
  }

  async deleteTestimonial(
    adminUser: SanitizedAuthUserDto,
    testimonialId: string,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    assertDatabaseConfigured(this.prisma);

    const existing = await this.prisma.testimonial.findUnique({ where: { id: testimonialId } });
    if (!existing) {
      throw new NotFoundException({
        code: 'SHOWCASE_ITEM_NOT_FOUND',
        message: 'Studio showcase story/video not found.',
      });
    }

    await this.prisma.$transaction([
      this.prisma.testimonial.delete({ where: { id: testimonialId } }),
      this.prisma.auditLog.create({
        data: {
          actorUserId: adminUser.id,
          actorRole: adminUser.role,
          action: 'ADMIN_TESTIMONIAL_DELETED',
          resourceType: 'Testimonial',
          resourceId: testimonialId,
          metadata: { customerName: existing.customerName, mediaType: existing.mediaType },
          ipAddress: meta.ipAddress ?? null,
          userAgent: meta.userAgent ?? null,
        },
      }),
    ]);

    this.catalogCache.invalidate();
    return { deleted: true, id: testimonialId };
  }

  async listInquiries() {
    assertDatabaseConfigured(this.prisma);

    const items = await this.prisma.customOrderInquiry.findMany({
      orderBy: [{ createdAt: 'desc' }],
    });

    return { items };
  }

  async updateInquiryStatus(
    adminUser: SanitizedAuthUserDto,
    inquiryId: string,
    dto: AdminInquiryUpdateDto,
    meta: { ipAddress?: string; userAgent?: string },
  ) {
    assertDatabaseConfigured(this.prisma);

    const existing = await this.prisma.customOrderInquiry.findUnique({ where: { id: inquiryId } });
    if (!existing) {
      throw new NotFoundException({
        code: 'INQUIRY_NOT_FOUND',
        message: 'Custom enquiry not found.',
      });
    }

    const [updated] = await this.prisma.$transaction([
      this.prisma.customOrderInquiry.update({
        where: { id: inquiryId },
        data: { status: dto.status },
      }),
      this.prisma.auditLog.create({
        data: {
          actorUserId: adminUser.id,
          actorRole: adminUser.role,
          action: 'ADMIN_INQUIRY_STATUS_UPDATED',
          resourceType: 'CustomOrderInquiry',
          resourceId: inquiryId,
          metadata: { previousStatus: existing.status, newStatus: dto.status },
          ipAddress: meta.ipAddress ?? null,
          userAgent: meta.userAgent ?? null,
        },
      }),
    ]);

    return { item: updated };
  }

  async listAuditLogs() {
    assertDatabaseConfigured(this.prisma);

    const items = await this.prisma.auditLog.findMany({
      orderBy: [{ createdAt: 'desc' }],
      take: 100,
      include: {
        actor: {
          select: { email: true, name: true },
        },
      },
    });

    return { items };
  }
}
