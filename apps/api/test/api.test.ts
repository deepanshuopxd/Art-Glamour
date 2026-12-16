import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/main';
import { PrismaService } from '../src/prisma/prisma.service';

const MOCK_CATEGORIES = [
  {
    id: 'cat-1',
    slug: 'nameplates',
    name: 'Resin Nameplates',
    tagline: 'Sacred entrance plaques & desk nameplates.',
    description: 'Hand-cast resin nameplates.',
    imageUrl: '/images/products/resin-shiva-home-nameplate.jpg',
    badgeLabel: 'Custom Lettering',
    sortOrder: 2,
    isActive: true,
    deletedAt: null,
    _count: { products: 1 },
  },
];

const MOCK_PRODUCTS = [
  {
    id: 'prod-1',
    categoryId: 'cat-1',
    slug: 'royal-varmala-bridal-preservation-frame',
    sku: 'AG-VRM-001',
    title: 'Royal Varmala & Bridal Keepsake Frame',
    shortDescription: 'Three-panel wedding varmala preservation frame.',
    fullDescription: 'Full studio varmala preservation description.',
    highlights: ['Moisture-dried preservation'],
    careInstructions: ['Keep away from direct afternoon sunlight'],
    customizationSchema: [{ key: 'coupleNames', label: 'Couple Names', required: true }],
    basePricePaise: 849900,
    availability: 'MADE_TO_ORDER',
    customizable: true,
    status: 'ACTIVE',
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    releaseOrder: 8,
    craftWindow: 'Typically 14-21 days',
    deletedAt: null,
    category: { slug: 'varmala-preservation', name: 'Varmala & Floral Frames' },
    media: [
      {
        id: 'med-1',
        type: 'IMAGE',
        url: '/images/products/resin-varmala-bridal-frame.jpg',
        thumbnailUrl: null,
        altText: 'Royal Varmala Frame',
        isPrimary: true,
      },
    ],
    variants: [
      {
        id: 'var-1',
        sku: 'AG-VRM-001-STD',
        label: 'Standard 18 × 24 inch Frame',
        priceDeltaPaise: 0,
        inventory: { trackStock: false, quantityAvailable: 0, reservedQuantity: 0 },
      },
    ],
  },
];

function createTestPrismaStub() {
  const state = {
    configured: true,
    throwSecretError: false,
  };

  const stub = {
    state,
    get isConfigured() {
      return state.configured;
    },
    async checkHealth() {
      return { configured: state.configured, connected: state.configured };
    },
    async inspectPublicTables() {
      return {
        configured: state.configured,
        connected: state.configured,
        tables: state.configured ? ['categories', 'products'] : [],
      };
    },
    async $transaction<T>(queries: Array<Promise<T>>) {
      return Promise.all(queries);
    },
    category: {
      findMany: async () => MOCK_CATEGORIES,
      findFirst: async ({ where }: { where: { slug?: string } }) =>
        MOCK_CATEGORIES.find((c) => c.slug === where.slug) ?? null,
    },
    product: {
      findMany: async () => {
        if (state.throwSecretError) {
          throw new Error('SENSITIVE_DB_PASSWORD_SHOULD_NOT_LEAK');
        }
        return MOCK_PRODUCTS;
      },
      count: async () => MOCK_PRODUCTS.length,
      findFirst: async ({ where }: { where: { slug?: string } }) =>
        MOCK_PRODUCTS.find((p) => p.slug === where.slug) ?? null,
    },
    testimonial: {
      findMany: async () => [],
    },
    customOrderInquiry: {
      create: async ({ data }: { data: { craftType: string } }) => ({
        id: 'inq-101',
        craftType: data.craftType,
        status: 'NEW',
        createdAt: new Date('2026-12-14T10:00:00.000Z'),
      }),
    },
  };

  return stub;
}

describeApiSuite();

function describeApiSuite() {
  let app: INestApplication;
  const prismaStub = createTestPrismaStub();

  before(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaStub)
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  after(async () => {
    await app.close();
  });

  test('GET /api/v1/health returns service status, INR mode, request ID, and Helmet headers', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.currency, 'INR');
    assert.equal(res.body.showcaseMode, 'whatsapp');
    assert.deepEqual(res.body.database, { configured: true, connected: true });
    assert.ok(res.headers['x-request-id']);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');

    const supabaseRes = await request(app.getHttpServer()).get('/api/v1/health/supabase').expect(200);
    assert.equal(supabaseRes.body.database.connected, true);
    assert.equal(supabaseRes.body.database.publicTableCount, 2);
    assert.equal(supabaseRes.body.storage.bucket, 'art-glamour-media');
  });

  test('GET /api/v1/categories lists active categories and enforces slug validation & 404', async () => {
    const listRes = await request(app.getHttpServer()).get('/api/v1/categories').expect(200);
    assert.equal(listRes.body.items.length, 1);
    assert.equal(listRes.body.items[0].slug, 'nameplates');

    const badRes = await request(app.getHttpServer())
      .get('/api/v1/categories/invalid_slug!')
      .expect(400);
    assert.equal(badRes.body.code, 'VALIDATION_ERROR');

    const notFoundRes = await request(app.getHttpServer())
      .get('/api/v1/categories/missing-category')
      .expect(404);
    assert.equal(notFoundRes.body.code, 'CATEGORY_NOT_FOUND');
  });

  test('GET /api/v1/products supports filtering, pagination validation, and slug details', async () => {
    const listRes = await request(app.getHttpServer())
      .get('/api/v1/products?category=nameplates&sort=price_asc&page=1&limit=10')
      .expect(200);
    assert.equal(listRes.body.items.length, 1);
    assert.equal(listRes.body.meta.total, 1);

    const invalidLimit = await request(app.getHttpServer())
      .get('/api/v1/products?limit=200')
      .expect(400);
    assert.equal(invalidLimit.body.code, 'VALIDATION_ERROR');

    const detailRes = await request(app.getHttpServer())
      .get('/api/v1/products/royal-varmala-bridal-preservation-frame')
      .expect(200);
    assert.equal(detailRes.body.sku, 'AG-VRM-001');
    assert.equal(detailRes.body.variants.length, 1);

    const missingProduct = await request(app.getHttpServer())
      .get('/api/v1/products/does-not-exist')
      .expect(404);
    assert.equal(missingProduct.body.code, 'PRODUCT_NOT_FOUND');
  });

  test('GET /api/v1/testimonials and POST /api/v1/custom-inquiries validate cleanly', async () => {
    const testimonialsRes = await request(app.getHttpServer())
      .get('/api/v1/testimonials')
      .expect(200);
    assert.deepEqual(testimonialsRes.body, { items: [] });

    await request(app.getHttpServer())
      .post('/api/v1/custom-inquiries')
      .send({ fullName: 'A', mobile: '123', craftType: 'bad', resinTone: 'x', brief: 'short' })
      .expect(400);

    const createdRes = await request(app.getHttpServer())
      .post('/api/v1/custom-inquiries')
      .send({
        fullName: 'Kanchan Sharma',
        mobile: '+91 9876543210',
        craftType: 'varmala-preservation',
        eventDate: '12 May 2026',
        resinTone: 'warm-cream-amber',
        brief: 'Looking to preserve dual wedding garlands in a three-panel wooden frame.',
      })
      .expect(201);
    assert.equal(createdRes.body.inquiry.id, 'inq-101');
    assert.equal(createdRes.body.inquiry.status, 'NEW');
  });

  test('Unhandled errors never leak internal error details and unconfigured DB returns 503', async () => {
    prismaStub.state.throwSecretError = true;
    const errRes = await request(app.getHttpServer()).get('/api/v1/products').expect(500);
    assert.equal(errRes.body.code, 'INTERNAL_SERVER_ERROR');
    assert.equal(JSON.stringify(errRes.body).includes('SENSITIVE_DB_PASSWORD'), false);
    prismaStub.state.throwSecretError = false;

    prismaStub.state.configured = false;
    const unconfiguredRes = await request(app.getHttpServer()).get('/api/v1/categories').expect(503);
    assert.equal(unconfiguredRes.body.code, 'DATABASE_NOT_CONFIGURED');
    prismaStub.state.configured = true;
  });
}
