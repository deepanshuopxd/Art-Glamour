import { z } from 'zod';

export const uuidParamSchema = z.string().uuid('Invalid resource ID');

const mediaUrlValidator = z
  .string()
  .trim()
  .min(1, 'Media URL is required')
  .refine(
    (val) => val.startsWith('/images/') || val.startsWith('https://'),
    'Media URL must start with /images/ or https://',
  );

export const adminProductCreateSchema = z.object({
  title: z.string().trim().min(2, 'Product title is required').max(140),
  categoryId: z.string().uuid('Select a valid category'),
  basePricePaise: z.coerce
    .number()
    .int('Price must be an integer in paise')
    .min(100, 'Price must be at least ₹1 (100 paise)')
    .max(50_000_000),
  availability: z.enum(['READY_TO_SHIP', 'MADE_TO_ORDER']).default('MADE_TO_ORDER'),
  customizable: z.boolean().default(true),
  craftWindow: z.string().trim().min(2).max(120).default('Typically 7–14 days crafting'),
  shortDescription: z.string().trim().min(5).max(320),
  fullDescription: z.string().trim().min(10).max(2500),
  primaryImageUrl: mediaUrlValidator,
  galleryUrls: z.array(mediaUrlValidator).max(6).optional(),
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).default('ACTIVE'),
  isFeatured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isNewArrival: z.boolean().default(true),
  highlights: z.array(z.string().trim().min(1).max(200)).max(8).optional(),
  careInstructions: z.array(z.string().trim().min(1).max(200)).max(8).optional(),
});

export type AdminProductCreateDto = z.infer<typeof adminProductCreateSchema>;

export const adminProductUpdateSchema = adminProductCreateSchema.partial();
export type AdminProductUpdateDto = z.infer<typeof adminProductUpdateSchema>;

export const ALLOWED_MEDIA_EXTENSIONS: Record<
  'image/png' | 'image/jpeg' | 'image/webp' | 'video/mp4' | 'video/webm',
  readonly string[]
> = {
  'image/png': ['png'],
  'image/jpeg': ['jpg', 'jpeg'],
  'image/webp': ['webp'],
  'video/mp4': ['mp4'],
  'video/webm': ['webm'],
};

export const adminSignedUploadSchema = z
  .object({
    fileName: z
      .string()
      .trim()
      .min(3)
      .max(120)
      .refine(
        (name) => !name.includes('/') && !name.includes('\\') && !name.includes('..') && !name.includes('\0'),
        'File name must not contain path traversal segments',
      ),
    contentType: z.enum([
      'image/png',
      'image/jpeg',
      'image/webp',
      'video/mp4',
      'video/webm',
    ]),
  })
  .superRefine((dto, ctx) => {
    const ext = dto.fileName.split('.').pop()?.toLowerCase() ?? '';
    const allowedExts = ALLOWED_MEDIA_EXTENSIONS[dto.contentType];
    if (!allowedExts.includes(ext)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['fileName'],
        message: `File extension ".${ext || 'none'}" does not match declared contentType (${dto.contentType}).`,
      });
    }
  });
export type AdminSignedUploadDto = z.infer<typeof adminSignedUploadSchema>;

export const adminManualOrderCreateSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(3, 'Unique Order ID must be at least 3 characters')
    .max(48)
    .regex(/^[A-Za-z0-9_-]+$/, 'Order ID may contain only letters, numbers, hyphens, or underscores'),
  customerEmail: z
    .string()
    .trim()
    .email('Enter a valid customer Gmail address')
    .transform((v) => v.toLowerCase()),
  customerName: z.string().trim().max(120).optional(),
  productId: z.string().uuid().optional().nullable(),
  productSummary: z.string().trim().min(2, 'Describe the product(s) ordered').max(320),
  totalPaise: z.coerce.number().int().min(100, 'Agreed INR amount must be at least ₹1').max(50_000_000),
  status: z
    .enum([
      'ORDER_PLACED',
      'ORDER_CONFIRMED',
      'IN_PRODUCTION',
      'READY_FOR_DISPATCH',
      'SHIPPED',
      'DELIVERED',
    ])
    .default('ORDER_CONFIRMED'),
  estimatedDeliveryAt: z.string().datetime().optional().nullable(),
  customerNotes: z.string().trim().max(500).optional(),
  internalAdminNotes: z.string().trim().max(500).optional(),
});

export type AdminManualOrderCreateDto = z.infer<typeof adminManualOrderCreateSchema>;

export const adminManualOrderUpdateSchema = z.object({
  status: z
    .enum([
      'ORDER_PLACED',
      'ORDER_CONFIRMED',
      'IN_PRODUCTION',
      'READY_FOR_DISPATCH',
      'SHIPPED',
      'DELIVERED',
      'CANCELLED',
    ])
    .optional(),
  totalPaise: z.coerce.number().int().min(100).max(50_000_000).optional(),
  estimatedDeliveryAt: z.string().datetime().optional().nullable(),
  customerNotes: z.string().trim().max(500).optional().nullable(),
  internalAdminNotes: z.string().trim().max(500).optional().nullable(),
  statusNote: z.string().trim().max(300).optional(),
  etaReason: z.string().trim().max(300).optional(),
});

export type AdminManualOrderUpdateDto = z.infer<typeof adminManualOrderUpdateSchema>;

export const adminCancellationDecisionSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED']),
  decisionReason: z
    .string()
    .trim()
    .min(3, 'Enter a reason for approving or rejecting this cancellation request')
    .max(500),
});

export type AdminCancellationDecisionDto = z.infer<
  typeof adminCancellationDecisionSchema
>;

export const adminTestimonialCreateSchema = z.object({
  customerName: z.string().trim().min(2, 'Display name or caption title is required').max(120),
  location: z.string().trim().max(120).optional().nullable(),
  productId: z.string().uuid().optional().nullable(),
  quote: z.string().trim().min(5, 'Share story quote or reel description').max(800),
  mediaUrl: mediaUrlValidator.optional().nullable(),
  mediaType: z.enum(['IMAGE', 'VIDEO']).default('IMAGE'),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export type AdminTestimonialCreateDto = z.infer<typeof adminTestimonialCreateSchema>;

export const adminTestimonialUpdateSchema = adminTestimonialCreateSchema.partial();
export type AdminTestimonialUpdateDto = z.infer<typeof adminTestimonialUpdateSchema>;

export const adminInquiryUpdateSchema = z.object({
  status: z.enum(['NEW', 'REVIEWED', 'QUOTED', 'ARCHIVED']),
});

export type AdminInquiryUpdateDto = z.infer<typeof adminInquiryUpdateSchema>;
