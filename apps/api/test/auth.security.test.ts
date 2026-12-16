import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import {
  ServiceUnavailableException,
  UnauthorizedException,
  type INestApplication,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { validateApiEnv } from '../src/config/env.schema';
import { configureApp } from '../src/main';
import { adminSignedUploadSchema } from '../src/modules/admin/admin.dto';
import { GoogleTokenVerifierService } from '../src/modules/auth/providers/google-verifier.service';
import { PrismaService } from '../src/prisma/prisma.service';

interface MemUser {
  id: string;
  email: string;
  name: string | null;
  role: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
  isActive: boolean;
  deletedAt: Date | null;
}

interface MemIdentity {
  id: string;
  userId: string;
  provider: 'GOOGLE';
  providerSubject: string;
  email: string | null;
}

interface MemSession {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
}

interface MemProduct {
  id: string;
  categoryId: string;
  title: string;
  slug: string;
  sku: string;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  careInstructions: string[];
  basePricePaise: number;
  availability: 'READY_TO_SHIP' | 'MADE_TO_ORDER';
  customizable: boolean;
  craftWindow: string;
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  releaseOrder: number;
  deletedAt: Date | null;
  updatedAt: Date;
}

interface MemOrder {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerEmail: string;
  customerName: string | null;
  productId: string | null;
  productSummary: string;
  totalPaise: number;
  currency: string;
  status: string;
  estimatedDeliveryAt: Date | null;
  customerNotes: string | null;
  internalAdminNotes: string | null;
  createdByAdminId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface MemCancellationRequest {
  id: string;
  orderId: string;
  userId: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedByAdminId: string | null;
  decisionReason: string | null;
  reviewedAt: Date | null;
  createdAt: Date;
}

function createInMemoryShowcasePrisma() {
  const users: MemUser[] = [];
  const identities: MemIdentity[] = [];
  const sessions: MemSession[] = [];
  const categories = [
    {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Resin Nameplates',
      slug: 'nameplates',
      sortOrder: 1,
      isActive: true,
      deletedAt: null,
    },
  ];
  const products: MemProduct[] = [
    {
      id: '22222222-2222-4222-8222-222222222222',
      categoryId: categories[0]!.id,
      title: 'Shivalaya Ivory & Mirror-Gold Nameplate',
      slug: 'shivalaya-ivory-nameplate',
      sku: 'AG-NMP-002',
      shortDescription: 'Blessing nameplate in cream resin & gold.',
      fullDescription: 'Handcrafted residential plaque crafted to order.',
      highlights: ['Handmade in Haldwani'],
      careInstructions: ['Wipe with dry microfiber cloth'],
      basePricePaise: 389900,
      availability: 'MADE_TO_ORDER',
      customizable: true,
      craftWindow: 'Typically 10–14 days',
      status: 'ACTIVE',
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: true,
      releaseOrder: 1,
      deletedAt: null,
      updatedAt: new Date(),
    },
  ];
  const orders: MemOrder[] = [];
  const statusHistory: Array<{
    id: string;
    orderId: string;
    fromStatus: string | null;
    toStatus: string;
    note: string | null;
    createdAt: Date;
  }> = [];
  const cancellations: MemCancellationRequest[] = [];
  const testimonials: Array<{
    id: string;
    customerName: string;
    location: string | null;
    productId: string | null;
    quote: string;
    mediaUrl: string | null;
    mediaType: 'IMAGE' | 'VIDEO';
    rating: number;
    isPublished: boolean;
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
  }> = [];
  const inquiries: Array<{
    id: string;
    fullName: string;
    mobile: string;
    craftType: string;
    eventDate: string | null;
    resinTone: string;
    brief: string;
    status: 'NEW' | 'REVIEWED' | 'QUOTED' | 'ARCHIVED';
    createdAt: Date;
    updatedAt: Date;
  }> = [];
  const audits: Array<Record<string, unknown>> = [];

  let counter = 1;
  const nextUuid = () => {
    const hex = String(counter++).padStart(12, '0');
    return `00000000-0000-4000-8000-${hex}`;
  };

  const attachUserRelations = (u: MemUser) => ({
    ...u,
    identities: identities
      .filter((id) => id.userId === u.id)
      .map((id) => ({ provider: id.provider, providerSubject: id.providerSubject })),
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const stub: any = {
    get isConfigured() {
      return true;
    },
    async checkHealth() {
      return { configured: true, connected: true };
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async $transaction<T>(arg: ((tx: any) => Promise<T>) | Array<Promise<T>>) {
      if (Array.isArray(arg)) {
        return Promise.all(arg);
      }
      return arg(stub);
    },
    user: {
      findFirst: async ({ where }: { where: { email?: string; isActive?: boolean } }) => {
        const found = users.find(
          (u) =>
            (!where.email || u.email === where.email) &&
            !u.deletedAt &&
            (where.isActive === undefined || u.isActive === where.isActive),
        );
        return found ? attachUserRelations(found) : null;
      },
      findMany: async () =>
        users
          .filter((u) => !u.deletedAt)
          .map((u) => ({
            ...u,
            createdAt: new Date(),
            orders: orders.filter((o) => o.userId === u.id || o.customerEmail === u.email),
          })),
      findUniqueOrThrow: async ({ where }: { where: { id: string } }) => {
        const found = users.find((u) => u.id === where.id);
        if (!found) throw new Error('User not found');
        return attachUserRelations(found);
      },
      create: async ({
        data,
      }: {
        data: {
          email: string;
          name?: string | null;
          role?: MemUser['role'];
          identities?: { create: { provider: 'GOOGLE'; providerSubject: string; email?: string | null } };
        };
      }) => {
        const created: MemUser = {
          id: nextUuid(),
          email: data.email,
          name: data.name ?? null,
          role: data.role ?? 'CUSTOMER',
          isActive: true,
          deletedAt: null,
        };
        users.push(created);
        if (data.identities?.create) {
          identities.push({
            id: nextUuid(),
            userId: created.id,
            provider: data.identities.create.provider,
            providerSubject: data.identities.create.providerSubject,
            email: data.identities.create.email ?? null,
          });
        }
        return attachUserRelations(created);
      },
      update: async ({ where, data }: { where: { id: string }; data: Partial<MemUser> }) => {
        const u = users.find((x) => x.id === where.id)!;
        Object.assign(u, data);
        return attachUserRelations(u);
      },
    },
    userIdentity: {
      findUnique: async ({
        where,
      }: {
        where: { provider_providerSubject: { provider: 'GOOGLE'; providerSubject: string } };
      }) => {
        const found = identities.find(
          (i) =>
            i.provider === where.provider_providerSubject.provider &&
            i.providerSubject === where.provider_providerSubject.providerSubject,
        );
        if (!found) return null;
        const user = users.find((u) => u.id === found.userId)!;
        return { ...found, user: attachUserRelations(user) };
      },
      create: async ({ data }: { data: Omit<MemIdentity, 'id'> }) => {
        const row = { id: nextUuid(), ...data };
        identities.push(row);
        return row;
      },
    },
    session: {
      create: async ({ data }: { data: Omit<MemSession, 'id' | 'revokedAt'> }) => {
        const s: MemSession = {
          id: nextUuid(),
          userId: data.userId,
          tokenHash: data.tokenHash,
          expiresAt: data.expiresAt,
          revokedAt: null,
        };
        sessions.push(s);
        return s;
      },
      findUnique: async ({ where }: { where: { tokenHash: string } }) => {
        const s = sessions.find((x) => x.tokenHash === where.tokenHash);
        if (!s) return null;
        const user = users.find((u) => u.id === s.userId)!;
        return { ...s, user: attachUserRelations(user) };
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: { id?: string; revokedAt?: null };
        data: { revokedAt: Date };
      }) => {
        let count = 0;
        for (const s of sessions) {
          if (where.id && s.id !== where.id) continue;
          if (where.revokedAt === null && s.revokedAt !== null) continue;
          s.revokedAt = data.revokedAt;
          count++;
        }
        return { count };
      },
    },
    category: {
      findMany: async () => categories,
      findFirst: async ({ where }: { where: { id?: string } }) =>
        categories.find((c) => c.id === where.id && !c.deletedAt) ?? null,
    },
    product: {
      count: async () => products.filter((p) => !p.deletedAt).length,
      findMany: async () =>
        products
          .filter((p) => !p.deletedAt)
          .map((p) => ({
            ...p,
            category: categories.find((c) => c.id === p.categoryId)!,
            media: [{ id: 'med-1', url: '/images/products/resin-shiva-home-nameplate.jpg' }],
          })),
      findFirst: async ({ where }: { where: { id?: string } }) => {
        const found = products.find((p) => p.id === where.id && !p.deletedAt);
        if (!found) return null;
        return {
          ...found,
          media: [{ id: 'med-1', url: '/images/products/resin-shiva-home-nameplate.jpg' }],
        };
      },
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const row: MemProduct = {
          id: (data.id as string | undefined) ?? nextUuid(),
          categoryId: data.categoryId as string,
          title: data.title as string,
          slug: data.slug as string,
          sku: data.sku as string,
          shortDescription: data.shortDescription as string,
          fullDescription: data.fullDescription as string,
          highlights: (data.highlights as string[]) ?? [],
          careInstructions: (data.careInstructions as string[]) ?? [],
          basePricePaise: data.basePricePaise as number,
          availability: data.availability as 'READY_TO_SHIP' | 'MADE_TO_ORDER',
          customizable: Boolean(data.customizable),
          craftWindow: data.craftWindow as string,
          status: data.status as 'DRAFT' | 'ACTIVE' | 'ARCHIVED',
          isFeatured: Boolean(data.isFeatured),
          isBestSeller: Boolean(data.isBestSeller),
          isNewArrival: Boolean(data.isNewArrival),
          releaseOrder: 0,
          deletedAt: null,
          updatedAt: new Date(),
        };
        products.push(row);
        return {
          ...row,
          category: categories.find((c) => c.id === row.categoryId)!,
          media: [{ url: '/images/products/resin-shiva-home-nameplate.jpg' }],
        };
      },
      update: async ({ where, data }: { where: { id: string }; data: Partial<MemProduct> }) => {
        const row = products.find((p) => p.id === where.id)!;
        Object.assign(row, data, { updatedAt: new Date() });
        return {
          ...row,
          category: categories.find((c) => c.id === row.categoryId)!,
          media: [{ url: '/images/products/resin-shiva-home-nameplate.jpg' }],
        };
      },
    },
    productMedia: {
      update: async () => ({}),
      create: async () => ({}),
      deleteMany: async () => ({ count: 0 }),
      createMany: async () => ({ count: 0 }),
    },
    order: {
      count: async ({ where }: { where?: { status?: { in?: string[] } } } = {}) => {
        if (!where?.status?.in) return orders.length;
        return orders.filter((o) => where.status!.in!.includes(o.status)).length;
      },
      aggregate: async () => ({
        _sum: {
          totalPaise: orders
            .filter((o) => o.status !== 'CANCELLED')
            .reduce((sum, o) => sum + o.totalPaise, 0),
        },
      }),
      findUnique: async ({ where }: { where: { id?: string; orderNumber?: string } }) =>
        orders.find(
          (o) =>
            (where.id && o.id === where.id) ||
            (where.orderNumber && o.orderNumber === where.orderNumber),
        ) ?? null,
      findFirst: async ({
        where,
      }: {
        where: { id: string; OR: Array<{ userId?: string; customerEmail?: string }> };
      }) => {
        const found = orders.find(
          (o) =>
            o.id === where.id &&
            where.OR.some(
              (cond) =>
                (cond.userId && o.userId === cond.userId) ||
                (cond.customerEmail && o.customerEmail === cond.customerEmail),
            ),
        );
        if (!found) return null;
        return {
          ...found,
          cancellationRequests: cancellations.filter(
            (c) => c.orderId === found.id && c.status === 'PENDING',
          ),
        };
      },
      findMany: async ({
        where,
        select,
      }: {
        where?: { OR?: Array<{ userId?: string; customerEmail?: string }> };
        select?: Record<string, unknown>;
      } = {}) => {
        const filtered = where?.OR
          ? orders.filter((o) =>
              where.OR!.some(
                (cond) =>
                  (cond.userId && o.userId === cond.userId) ||
                  (cond.customerEmail && o.customerEmail === cond.customerEmail),
              ),
            )
          : orders;
        return filtered.map((o) => {
          const full = {
            ...o,
            product: products.find((p) => p.id === o.productId) ?? null,
            statusHistory: statusHistory.filter((h) => h.orderId === o.id),
            cancellationRequests: cancellations.filter((c) => c.orderId === o.id),
          };
          if (select) {
            const projected: Record<string, unknown> = {};
            for (const key of Object.keys(select)) {
              if (select[key]) projected[key] = full[key as keyof typeof full];
            }
            return projected;
          }
          return full;
        });
      },
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const created: MemOrder = {
          id: (data.id as string | undefined) ?? nextUuid(),
          orderNumber: data.orderNumber as string,
          userId: (data.userId as string | null) ?? null,
          customerEmail: data.customerEmail as string,
          customerName: (data.customerName as string | null) ?? null,
          productId: (data.productId as string | null) ?? null,
          productSummary: data.productSummary as string,
          totalPaise: data.totalPaise as number,
          currency: 'INR',
          status: (data.status as string) ?? 'ORDER_CONFIRMED',
          estimatedDeliveryAt: (data.estimatedDeliveryAt as Date | null) ?? null,
          customerNotes: (data.customerNotes as string | null) ?? null,
          internalAdminNotes: (data.internalAdminNotes as string | null) ?? null,
          createdByAdminId: (data.createdByAdminId as string | null) ?? null,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        orders.push(created);
        const hist = data.statusHistory as { create?: { fromStatus: string | null; toStatus: string; note: string | null } } | undefined;
        if (hist?.create) {
          statusHistory.push({
            id: nextUuid(),
            orderId: created.id,
            fromStatus: hist.create.fromStatus,
            toStatus: hist.create.toStatus,
            note: hist.create.note,
            createdAt: new Date(),
          });
        }
        return created;
      },
      update: async ({ where, data }: { where: { id: string }; data: Partial<MemOrder> }) => {
        const row = orders.find((o) => o.id === where.id)!;
        Object.assign(row, data, { updatedAt: new Date() });
        return row;
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: { customerEmail: string; userId: null };
        data: { userId: string };
      }) => {
        let count = 0;
        for (const o of orders) {
          if (o.customerEmail === where.customerEmail && o.userId === null) {
            o.userId = data.userId;
            count++;
          }
        }
        return { count };
      },
    },
    orderStatusHistory: {
      create: async ({
        data,
      }: {
        data: { orderId: string; fromStatus: string | null; toStatus: string; note?: string | null };
      }) => {
        const row = {
          id: nextUuid(),
          orderId: data.orderId,
          fromStatus: data.fromStatus,
          toStatus: data.toStatus,
          note: data.note ?? null,
          createdAt: new Date(),
        };
        statusHistory.push(row);
        return row;
      },
    },
    cancellationRequest: {
      count: async ({ where }: { where?: { status?: string } } = {}) =>
        cancellations.filter((c) => !where?.status || c.status === where.status).length,
      findMany: async () =>
        cancellations.map((c) => ({
          ...c,
          order: orders.find((o) => o.id === c.orderId)!,
          customer: users.find((u) => u.id === c.userId)!,
        })),
      findUnique: async ({ where }: { where: { id: string } }) => {
        const found = cancellations.find((c) => c.id === where.id);
        if (!found) return null;
        return {
          ...found,
          order: orders.find((o) => o.id === found.orderId)!,
        };
      },
      create: async ({
        data,
      }: {
        data: { id?: string; orderId: string; userId: string; reason: string; status: 'PENDING' };
      }) => {
        const row: MemCancellationRequest = {
          id: data.id ?? nextUuid(),
          orderId: data.orderId,
          userId: data.userId,
          reason: data.reason,
          status: data.status,
          reviewedByAdminId: null,
          decisionReason: null,
          reviewedAt: null,
          createdAt: new Date(),
        };
        cancellations.push(row);
        return row;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Partial<MemCancellationRequest>;
      }) => {
        const row = cancellations.find((c) => c.id === where.id)!;
        Object.assign(row, data);
        return row;
      },
    },
    testimonial: {
      findMany: async ({ where }: { where?: { isPublished?: boolean } } = {}) =>
        testimonials
          .filter((t) => where?.isPublished === undefined || t.isPublished === where.isPublished)
          .map((t) => ({
            ...t,
            product: t.productId ? products.find((p) => p.id === t.productId) ?? null : null,
          })),
      findUnique: async ({ where }: { where: { id: string } }) =>
        testimonials.find((t) => t.id === where.id) ?? null,
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const row = {
          id: (data.id as string | undefined) ?? nextUuid(),
          customerName: data.customerName as string,
          location: (data.location as string | null) ?? null,
          productId: (data.productId as string | null) ?? null,
          quote: data.quote as string,
          mediaUrl: (data.mediaUrl as string | null) ?? null,
          mediaType: (data.mediaType as 'IMAGE' | 'VIDEO') ?? 'IMAGE',
          rating: (data.rating as number) ?? 5,
          isPublished: Boolean(data.isPublished ?? true),
          sortOrder: (data.sortOrder as number) ?? 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        testimonials.push(row);
        return {
          ...row,
          product: row.productId ? products.find((p) => p.id === row.productId) ?? null : null,
        };
      },
      update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const row = testimonials.find((t) => t.id === where.id)!;
        Object.assign(row, data, { updatedAt: new Date() });
        return {
          ...row,
          product: row.productId ? products.find((p) => p.id === row.productId) ?? null : null,
        };
      },
      delete: async ({ where }: { where: { id: string } }) => {
        const idx = testimonials.findIndex((t) => t.id === where.id);
        const removed = testimonials[idx]!;
        testimonials.splice(idx, 1);
        return removed;
      },
    },
    customOrderInquiry: {
      findMany: async () => inquiries,
      findUnique: async ({ where }: { where: { id: string } }) =>
        inquiries.find((i) => i.id === where.id) ?? null,
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const row = {
          id: nextUuid(),
          fullName: data.fullName as string,
          mobile: data.mobile as string,
          craftType: data.craftType as string,
          eventDate: (data.eventDate as string | null) ?? null,
          resinTone: data.resinTone as string,
          brief: data.brief as string,
          status: 'NEW' as const,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        inquiries.push(row);
        return row;
      },
      update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const row = inquiries.find((i) => i.id === where.id)!;
        Object.assign(row, data, { updatedAt: new Date() });
        return row;
      },
    },
    auditLog: {
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const row = {
          id: nextUuid(),
          createdAt: new Date(),
          ...data,
        };
        audits.push(row);
        return row;
      },
      findMany: async () =>
        [...audits].reverse().map((a) => ({
          ...a,
          actor: users.find((u) => u.id === a.actorUserId) ?? null,
        })),
    },
  };

  return stub;
}

describeSuite();

function describeSuite() {
  let app: INestApplication;
  const prismaStub = createInMemoryShowcasePrisma();

  const googleVerifierStub = {
    async verifyIdToken(idToken: string) {
      if (idToken === 'valid-customer-a-token-value') {
        return {
          subject: 'sub-cust-a',
          email: 'customer.a@gmail.com',
          emailVerified: true,
          name: 'Customer A',
        };
      }
      if (idToken === 'valid-customer-b-token-value') {
        return {
          subject: 'sub-cust-b',
          email: 'customer.b@gmail.com',
          emailVerified: true,
          name: 'Customer B',
        };
      }
      if (idToken === 'valid-manual-client-token-value') {
        return {
          subject: 'sub-manual-client',
          email: 'manual.client@gmail.com',
          emailVerified: true,
          name: 'Manual Client',
        };
      }
      if (idToken === 'valid-owner-1-token-value') {
        return {
          subject: 'sub-owner-1',
          email: 'owner.one@gmail.com',
          emailVerified: true,
          name: 'Owner One',
        };
      }
      if (idToken === 'valid-owner-2-token-value') {
        return {
          subject: 'sub-owner-2',
          email: 'owner.two@gmail.com',
          emailVerified: true,
          name: 'Owner Two',
        };
      }
      throw new UnauthorizedException({
        code: 'INVALID_GOOGLE_TOKEN',
        message: 'Invalid Google token',
      });
    },
  };

  before(async () => {
    const testConfig = new ConfigService({
      NODE_ENV: 'test',
      CORS_ORIGIN: 'http://localhost:3000',
      SESSION_SECRET: 'test-session-secret-at-least-32-characters',
      SESSION_COOKIE_NAME: 'ag_session',
      ADMIN_SESSION_COOKIE_NAME: 'ag_admin_session',
      SESSION_TTL_HOURS: 168,
      ADMIN_SESSION_TTL_HOURS: 12,
      ADMIN_ALLOWED_EMAILS: 'owner.one@gmail.com,owner.two@gmail.com',
    });

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaStub)
      .overrideProvider(GoogleTokenVerifierService)
      .useValue(googleVerifierStub)
      .overrideProvider(ConfigService)
      .useValue(testConfig)
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  after(async () => {
    await app.close();
  });

  test('Google-only customer sign-in sets ag_session, removes OTP endpoints (404), and blocks customer from Admin routes', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/otp/request')
      .send({ phone: '9876543210' })
      .expect(404);

    await request(app.getHttpServer())
      .post('/api/v1/auth/google')
      .send({ idToken: 'bad-token-value-1234567890' })
      .expect(401);

    const okRes = await request(app.getHttpServer())
      .post('/api/v1/auth/google')
      .send({ idToken: 'valid-customer-a-token-value' })
      .expect(200);
    assert.equal(okRes.body.user.email, 'customer.a@gmail.com');
    const cookies = okRes.headers['set-cookie'] as unknown as string[];
    assert.ok(cookies[0].includes('ag_session='));

    await request(app.getHttpServer()).get('/api/v1/admin/overview').expect(401);

    await request(app.getHttpServer())
      .get('/api/v1/admin/overview')
      .set('Cookie', cookies)
      .expect(403);
  });

  test('Only the two configured Gmail accounts may sign into private Admin portal', async () => {
    // Unauthorized Gmail rejected cleanly with 403
    const denied = await request(app.getHttpServer())
      .post('/api/v1/auth/admin/google')
      .send({ idToken: 'valid-customer-a-token-value' })
      .expect(403);
    assert.equal(denied.body.code, 'ADMIN_ACCESS_DENIED');

    // Authorized owner 1 & owner 2 succeed (even if owner 1 signed into customer portal previously!)
    await request(app.getHttpServer())
      .post('/api/v1/auth/google')
      .send({ idToken: 'valid-owner-1-token-value' })
      .expect(200);

    const owner1 = await request(app.getHttpServer())
      .post('/api/v1/auth/admin/google')
      .send({ idToken: 'valid-owner-1-token-value' })
      .expect(200);
    assert.equal(owner1.body.user.role, 'ADMIN');
    const owner1Cookie = owner1.headers['set-cookie'] as unknown as string[];
    assert.ok(owner1Cookie[0].includes('ag_admin_session='));

    // CSRF guard also protects admin cookie mutations against cross-origin POSTs
    const adminCsrf = await request(app.getHttpServer())
      .post('/api/v1/auth/admin/logout')
      .set('Cookie', owner1Cookie)
      .set('Origin', 'https://evil-attacker.example')
      .expect(403);
    assert.equal(adminCsrf.body.code, 'CSRF_ORIGIN_REJECTED');

    const owner2 = await request(app.getHttpServer())
      .post('/api/v1/auth/admin/google')
      .send({ idToken: 'valid-owner-2-token-value' })
      .expect(200);
    assert.equal(owner2.body.user.email, 'owner.two@gmail.com');

    await request(app.getHttpServer())
      .get('/api/v1/admin/overview')
      .set('Cookie', owner1Cookie)
      .expect(200);
  });

  test('Admin can add products, update demand-based prices, create manual orders matched by Gmail, and control cancellation decisions', async () => {
    const ownerLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/admin/google')
      .send({ idToken: 'valid-owner-1-token-value' })
      .expect(200);
    const adminCookie = ownerLogin.headers['set-cookie'] as unknown as string[];

    // 1. Admin creates a new product & updates its price
    const createdProduct = await request(app.getHttpServer())
      .post('/api/v1/admin/products')
      .set('Cookie', adminCookie)
      .send({
        categoryId: '11111111-1111-4111-8111-111111111111',
        title: 'Custom Golden Varmala Clock',
        basePricePaise: 499900,
        shortDescription: 'Handmade custom floral resin wall clock.',
        fullDescription: 'Handmade floral clock preserved in warm amber resin.',
        primaryImageUrl: '/images/products/resin-varmala-bridal-frame.jpg',
      })
      .expect(201);

    const newProductId = createdProduct.body.product.id as string;
    const pricePatched = await request(app.getHttpServer())
      .patch(`/api/v1/admin/products/${newProductId}`)
      .set('Cookie', adminCookie)
      .send({ basePricePaise: 549900 })
      .expect(200);
    assert.equal(pricePatched.body.product.basePricePaise, 549900);

    // 2. Reject creating order for unregistered Gmail account cleanly
    const rejectedOrder = await request(app.getHttpServer())
      .post('/api/v1/admin/orders')
      .set('Cookie', adminCookie)
      .send({
        orderNumber: 'AG-WA-2026-UNREG',
        customerEmail: 'unregistered.guest@gmail.com',
        productSummary: 'Unregistered Customer Attempt',
        totalPaise: 249900,
      })
      .expect(400);
    assert.equal(rejectedOrder.body.code, 'CUSTOMER_ACCOUNT_NOT_FOUND');

    // Customers sign in with Google first so their Gmail account exists in database
    const custBLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/google')
      .send({ idToken: 'valid-customer-b-token-value' })
      .expect(200);
    const custBCookie = custBLogin.headers['set-cookie'] as unknown as string[];

    await request(app.getHttpServer())
      .post('/api/v1/auth/google')
      .send({ idToken: 'valid-manual-client-token-value' })
      .expect(200);

    // Owner creates an order for registered Customer B
    const createdOrder = await request(app.getHttpServer())
      .post('/api/v1/admin/orders')
      .set('Cookie', adminCookie)
      .send({
        orderNumber: 'AG-WA-2026-001',
        customerEmail: 'customer.b@gmail.com',
        customerName: 'Customer B',
        productId: newProductId,
        productSummary: 'Custom Golden Varmala Clock (18 inch)',
        totalPaise: 549900,
        customerNotes: 'Confirmed over WhatsApp with Haldwani pickup note',
      })
      .expect(201);
    const orderId = createdOrder.body.order.id as string;

    // Owner creates an unlinked manual entry product order for registered manual.client@gmail.com, marks Delivered, then rewinds to Ready for Dispatch
    const manualItemOrder = await request(app.getHttpServer())
      .post('/api/v1/admin/orders')
      .set('Cookie', adminCookie)
      .send({
        orderNumber: 'AG-WA-2026-MAN',
        customerEmail: 'manual.client@gmail.com',
        productId: null,
        productSummary: 'Custom Unlisted Resin Table Clock',
        totalPaise: 320000,
      })
      .expect(201);
    const manualOrderId = manualItemOrder.body.order.id as string;

    const deliveredRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/orders/${manualOrderId}`)
      .set('Cookie', adminCookie)
      .send({ status: 'DELIVERED' })
      .expect(200);
    assert.equal(deliveredRes.body.order.status, 'DELIVERED');

    const revertedRes = await request(app.getHttpServer())
      .patch(`/api/v1/admin/orders/${manualOrderId}`)
      .set('Cookie', adminCookie)
      .send({ status: 'READY_FOR_DISPATCH', statusNote: 'Re-checking packaging quality' })
      .expect(200);
    assert.equal(revertedRes.body.order.status, 'READY_FOR_DISPATCH');

    // Duplicate Order ID rejected cleanly
    await request(app.getHttpServer())
      .post('/api/v1/admin/orders')
      .set('Cookie', adminCookie)
      .send({
        orderNumber: 'AG-WA-2026-001',
        customerEmail: 'customer.b@gmail.com',
        productSummary: 'Duplicate test',
        totalPaise: 100000,
      })
      .expect(409);

    // 3. Admin orders endpoint also lists registered customer emails & Customer B sees ONLY their order in My Orders
    const adminOrdersRes = await request(app.getHttpServer())
      .get('/api/v1/admin/orders')
      .set('Cookie', adminCookie)
      .expect(200);
    assert.ok(
      adminOrdersRes.body.registeredAccounts.some(
        (u: { email: string }) => u.email === 'customer.b@gmail.com',
      ),
    );

    const myOrdersRes = await request(app.getHttpServer())
      .get('/api/v1/orders/my')
      .set('Cookie', custBCookie)
      .expect(200);
    assert.equal(myOrdersRes.body.items.length, 1);
    assert.equal(myOrdersRes.body.items[0].orderNumber, 'AG-WA-2026-001');
    assert.equal(myOrdersRes.body.items[0].internalAdminNotes, undefined);

    // Customer A cannot view or cancel Customer B's order
    const custALogin = await request(app.getHttpServer())
      .post('/api/v1/auth/google')
      .send({ idToken: 'valid-customer-a-token-value' })
      .expect(200);
    const custACookie = custALogin.headers['set-cookie'] as unknown as string[];

    const custAOrders = await request(app.getHttpServer())
      .get('/api/v1/orders/my')
      .set('Cookie', custACookie)
      .expect(200);
    assert.equal(custAOrders.body.items.length, 0);

    await request(app.getHttpServer())
      .post(`/api/v1/orders/${orderId}/cancellation-request`)
      .set('Cookie', custACookie)
      .send({ reason: 'Trying unauthorized cancellation on another order' })
      .expect(404);

    // 4. Customer B submits cancellation request -> Order stays ORDER_CONFIRMED until owner approves
    const reqCancel = await request(app.getHttpServer())
      .post(`/api/v1/orders/${orderId}/cancellation-request`)
      .set('Cookie', custBCookie)
      .send({ reason: 'Need to reschedule ceremony date on WhatsApp.' })
      .expect(201);
    assert.equal(reqCancel.body.request.status, 'PENDING');

    const myAfterReq = await request(app.getHttpServer())
      .get('/api/v1/orders/my')
      .set('Cookie', custBCookie)
      .expect(200);
    assert.equal(myAfterReq.body.items[0].status, 'ORDER_CONFIRMED');

    // 5. Owner approves cancellation -> Order transitions to CANCELLED
    await request(app.getHttpServer())
      .post(`/api/v1/admin/cancellations/${reqCancel.body.request.id}/decision`)
      .set('Cookie', adminCookie)
      .send({ decision: 'APPROVED', decisionReason: 'Confirmed before resin pouring started.' })
      .expect(200);

    const myFinal = await request(app.getHttpServer())
      .get('/api/v1/orders/my')
      .set('Cookie', custBCookie)
      .expect(200);
    assert.equal(myFinal.body.items[0].status, 'CANCELLED');
    assert.equal(myFinal.body.items[0].cancellationRequests[0].status, 'APPROVED');
  });

  test('Env schema strictly allows max 2 Gmail accounts and GoogleTokenVerifierService enforces audience checks', async () => {
    const valid = validateApiEnv({
      NODE_ENV: 'development',
      GOOGLE_CLIENT_ID: '1234567890-abcdefg.apps.googleusercontent.com',
      NEXT_PUBLIC_GOOGLE_CLIENT_ID: '1234567890-abcdefg.apps.googleusercontent.com',
      ADMIN_ALLOWED_EMAILS: 'first.owner@gmail.com, second.owner@gmail.com',
    });
    assert.equal(valid.GOOGLE_CLIENT_ID, '1234567890-abcdefg.apps.googleusercontent.com');

    // Rejects > 2 Gmail accounts
    assert.throws(
      () =>
        validateApiEnv({
          NODE_ENV: 'development',
          ADMIN_ALLOWED_EMAILS: 'a@gmail.com,b@gmail.com,c@gmail.com',
        }),
      /at most 2 specific Gmail accounts/,
    );

    // Rejects non-Gmail account
    assert.throws(
      () =>
        validateApiEnv({
          NODE_ENV: 'development',
          ADMIN_ALLOWED_EMAILS: 'owner@yahoo.com',
        }),
      /Gmail addresses only/,
    );

    const unconfiguredVerifier = new GoogleTokenVerifierService(
      new ConfigService({
        GOOGLE_CLIENT_ID: 'REPLACE_WITH_GOOGLE_OAUTH_CLIENT_ID.apps.googleusercontent.com',
      }),
    );
    await assert.rejects(
      () => unconfiguredVerifier.verifyIdToken('fake.jwt.token'),
      ServiceUnavailableException,
    );

    const verifier = new GoogleTokenVerifierService(
      new ConfigService({ GOOGLE_CLIENT_ID: '1234567890-abcdefg.apps.googleusercontent.com' }),
    );
    await assert.rejects(
      () => verifier.verifyIdToken('malformed.id.token.value'),
      UnauthorizedException,
    );
  });

  test('Logout revokes session and CsrfOriginGuard blocks cross-origin mutations', async () => {
    const anonSession = await request(app.getHttpServer())
      .get('/api/v1/auth/session')
      .expect(200);
    assert.equal(anonSession.body.authenticated, false);
    assert.equal(anonSession.body.user, null);

    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/google')
      .send({ idToken: 'valid-customer-a-token-value' })
      .expect(200);
    const cookie = loginRes.headers['set-cookie'] as unknown as string[];

    const activeSession = await request(app.getHttpServer())
      .get('/api/v1/auth/session')
      .set('Cookie', cookie)
      .expect(200);
    assert.equal(activeSession.body.authenticated, true);
    assert.equal(activeSession.body.user.email, 'customer.a@gmail.com');

    const csrfRes = await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .set('Origin', 'https://evil-attacker.example')
      .expect(403);
    assert.equal(csrfRes.body.code, 'CSRF_ORIGIN_REJECTED');

    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .set('Origin', 'http://localhost:3000')
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', cookie)
      .expect(401);

    const loggedOutSession = await request(app.getHttpServer())
      .get('/api/v1/auth/session')
      .set('Cookie', cookie)
      .expect(200);
    assert.equal(loggedOutSession.body.authenticated, false);
    assert.equal(loggedOutSession.body.user, null);
  });

  test('Admin manages showcase videos/stories, ETA history, customers, inquiries, and audit logs while enforcing RBAC', async () => {
    const ownerLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/admin/google')
      .send({ idToken: 'valid-owner-1-token-value' })
      .expect(200);
    const adminCookie = ownerLogin.headers['set-cookie'] as unknown as string[];

    const custLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/google')
      .send({ idToken: 'valid-customer-b-token-value' })
      .expect(200);
    const custCookie = custLogin.headers['set-cookie'] as unknown as string[];

    // Customer cannot access new Admin endpoints
    await request(app.getHttpServer())
      .get('/api/v1/admin/customers')
      .set('Cookie', custCookie)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/admin/audit-logs')
      .set('Cookie', custCookie)
      .expect(403);

    // ETA change without status change still records OrderStatusHistory with [ETA: ...] + reason
    const orderForEta = await request(app.getHttpServer())
      .post('/api/v1/admin/orders')
      .set('Cookie', adminCookie)
      .send({
        orderNumber: 'AG-WA-2026-ETA1',
        customerEmail: 'customer.b@gmail.com',
        productSummary: 'Varmala ETA Tracking Frame',
        totalPaise: 620000,
        estimatedDeliveryAt: '2026-12-28T12:00:00.000Z',
      })
      .expect(201);
    const etaOrderId = orderForEta.body.order.id as string;

    await request(app.getHttpServer())
      .patch(`/api/v1/admin/orders/${etaOrderId}`)
      .set('Cookie', adminCookie)
      .send({
        estimatedDeliveryAt: '2027-01-05T12:00:00.000Z',
        etaReason: 'Extra 7-day silica floral curing cycle requested',
      })
      .expect(200);

    const custOrdersAfterEta = await request(app.getHttpServer())
      .get('/api/v1/orders/my')
      .set('Cookie', custCookie)
      .expect(200);
    const tracked = custOrdersAfterEta.body.items.find(
      (o: { id: string }) => o.id === etaOrderId,
    );
    assert.ok(tracked);
    assert.ok(
      tracked.statusHistory.some(
        (h: { note: string | null }) =>
          typeof h.note === 'string' && h.note.includes('Extra 7-day silica floral curing cycle'),
      ),
    );

    // Admin creates published customer photo story & studio craft video -> visible via public /testimonials
    const createdStory = await request(app.getHttpServer())
      .post('/api/v1/admin/testimonials')
      .set('Cookie', adminCookie)
      .send({
        customerName: 'Aditi & Rohan',
        location: 'Haldwani',
        quote: 'Our wedding varmala came out glowing like glass.',
        mediaType: 'IMAGE',
        mediaUrl: '/images/products/resin-varmala-bridal-frame.jpg',
        rating: 5,
        isPublished: true,
      })
      .expect(201);

    const createdVideo = await request(app.getHttpServer())
      .post('/api/v1/admin/testimonials')
      .set('Cookie', adminCookie)
      .send({
        customerName: 'Amber Gold Bangle Pour',
        quote: 'Watching first amber resin layer pour inside the studio.',
        mediaType: 'VIDEO',
        mediaUrl: 'https://example.supabase.co/storage/v1/object/public/art-glamour-media/reel.mp4',
        isPublished: true,
      })
      .expect(201);

    const pubTestimonials = await request(app.getHttpServer())
      .get('/api/v1/testimonials')
      .expect(200);
    assert.equal(pubTestimonials.body.items.length, 2);

    // Admin deletes the story -> no longer in public /testimonials
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/testimonials/${createdStory.body.item.id as string}`)
      .set('Cookie', adminCookie)
      .expect(200);

    const pubAfterDelete = await request(app.getHttpServer())
      .get('/api/v1/testimonials')
      .expect(200);
    assert.equal(pubAfterDelete.body.items.length, 1);
    assert.equal(pubAfterDelete.body.items[0].id, createdVideo.body.item.id);

    // Customer submits inquiry -> Admin lists & marks QUOTED
    const inqCreated = await request(app.getHttpServer())
      .post('/api/v1/custom-inquiries')
      .send({
        fullName: 'Neha Joshi',
        mobile: '+91 9876543210',
        craftType: 'varmala-preservation',
        resinTone: 'warm-cream-amber',
        brief: 'Need 24-inch custom rose garland shadowbox frame.',
      })
      .expect(201);

    const inqList = await request(app.getHttpServer())
      .get('/api/v1/admin/inquiries')
      .set('Cookie', adminCookie)
      .expect(200);
    assert.equal(inqList.body.items.length, 1);

    const inqPatched = await request(app.getHttpServer())
      .patch(`/api/v1/admin/inquiries/${inqCreated.body.inquiry.id as string}`)
      .set('Cookie', adminCookie)
      .send({ status: 'QUOTED' })
      .expect(200);
    assert.equal(inqPatched.body.item.status, 'QUOTED');

    // Customers directory & audit logs return populated data
    const custList = await request(app.getHttpServer())
      .get('/api/v1/admin/customers')
      .set('Cookie', adminCookie)
      .expect(200);
    assert.ok(custList.body.items.some((c: { email: string }) => c.email === 'customer.b@gmail.com'));

    const auditList = await request(app.getHttpServer())
      .get('/api/v1/admin/audit-logs')
      .set('Cookie', adminCookie)
      .expect(200);
    assert.ok(
      auditList.body.items.some((a: { action: string }) => a.action === 'ADMIN_ORDER_ETA_UPDATED'),
    );
  });

  test('Phase 09 security: upload validation, scheme rejection, IDOR, internal note redaction, and oversized payload cap', async () => {
    const ownerLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/admin/google')
      .send({ idToken: 'valid-owner-1-token-value' })
      .expect(200);
    const adminCookie = ownerLogin.headers['set-cookie'] as unknown as string[];

    const custALogin = await request(app.getHttpServer())
      .post('/api/v1/auth/google')
      .send({ idToken: 'valid-customer-a-token-value' })
      .expect(200);
    const custACookie = custALogin.headers['set-cookie'] as unknown as string[];

    const custBLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/google')
      .send({ idToken: 'valid-customer-b-token-value' })
      .expect(200);
    const custBCookie = custBLogin.headers['set-cookie'] as unknown as string[];

    // 1. Signed-upload rejects path traversal & mismatched/script extensions while accepting valid pairs
    assert.equal(
      adminSignedUploadSchema.safeParse({
        fileName: '../../../etc/passwd.png',
        contentType: 'image/png',
      }).success,
      false,
    );
    assert.equal(
      adminSignedUploadSchema.safeParse({
        fileName: 'payload.html',
        contentType: 'image/png',
      }).success,
      false,
    );
    assert.equal(
      adminSignedUploadSchema.safeParse({
        fileName: 'amber-bangles-01.webp',
        contentType: 'image/webp',
      }).success,
      true,
    );

    await request(app.getHttpServer())
      .post('/api/v1/admin/media/signed-upload')
      .set('Cookie', adminCookie)
      .send({ fileName: '../traversal.png', contentType: 'image/png' })
      .expect(400);

    await request(app.getHttpServer())
      .post('/api/v1/admin/media/signed-upload')
      .set('Cookie', adminCookie)
      .send({ fileName: 'xss.svg', contentType: 'image/png' })
      .expect(400);

    // 2. Reject javascript:/http:// image URLs on product & testimonial creation
    await request(app.getHttpServer())
      .post('/api/v1/admin/products')
      .set('Cookie', adminCookie)
      .send({
        categoryId: '11111111-1111-4111-8111-111111111111',
        title: 'XSS Probe Product',
        basePricePaise: 150000,
        shortDescription: 'Test product description.',
        fullDescription: 'Long test product description for scheme check.',
        primaryImageUrl: 'javascript:alert(1)',
      })
      .expect(400);

    // 3. Reject manual order creation if customer Gmail is not registered in User table
    const missingUserRes = await request(app.getHttpServer())
      .post('/api/v1/admin/orders')
      .set('Cookie', adminCookie)
      .send({
        orderNumber: 'AG-WA-2026-MISS1',
        customerEmail: 'unregistered.user@gmail.com',
        productSummary: 'Resin Keychain Set',
        totalPaise: 75000,
      })
      .expect(400);
    assert.equal(missingUserRes.body.code, 'CUSTOMER_ACCOUNT_NOT_FOUND');

    // 4. Create order with private internalAdminNotes for Customer B -> ensure Customer B sees order WITHOUT internalAdminNotes, and Customer A cannot IDOR cancel it
    const orderCreated = await request(app.getHttpServer())
      .post('/api/v1/admin/orders')
      .set('Cookie', adminCookie)
      .send({
        orderNumber: 'AG-WA-2026-PRIV1',
        customerEmail: 'customer.b@gmail.com',
        productSummary: 'Secret Resin Frame',
        totalPaise: 450000,
        customerNotes: 'Gift wrap with gold ribbon',
        internalAdminNotes: 'PRIVATE_MARGIN_COST_DATA',
      })
      .expect(201);
    const privOrderId = orderCreated.body.order.id as string;

    const custBOrders = await request(app.getHttpServer())
      .get('/api/v1/orders/my')
      .set('Cookie', custBCookie)
      .expect(200);
    const bOrder = custBOrders.body.items.find((o: { id: string }) => o.id === privOrderId);
    assert.ok(bOrder);
    assert.equal(bOrder.customerNotes, 'Gift wrap with gold ribbon');
    assert.equal('internalAdminNotes' in bOrder, false);
    assert.equal(JSON.stringify(custBOrders.body).includes('PRIVATE_MARGIN_COST_DATA'), false);

    // Cross-customer IDOR attempt fails with 404
    await request(app.getHttpServer())
      .post(`/api/v1/orders/${privOrderId}/cancellation-request`)
      .set('Cookie', custACookie)
      .send({ reason: 'Unauthorized attempt against another customer order' })
      .expect(404);

    // Direct order cancel/delete routes do not exist for customers
    await request(app.getHttpServer())
      .delete(`/api/v1/orders/${privOrderId}`)
      .set('Cookie', custBCookie)
      .expect(404);

    // 5. Express HTTP body limit rejects oversized >120KB JSON payloads before Zod collection validation
    await request(app.getHttpServer())
      .post('/api/v1/custom-inquiries')
      .send({
        fullName: 'Payload Probe',
        mobile: '+91 9876543210',
        craftType: 'nameplate',
        resinTone: 'amber',
        brief: 'A'.repeat(140_000),
      })
      .expect(413);
  });
}
