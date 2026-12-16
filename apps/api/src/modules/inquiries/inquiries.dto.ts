import { z } from 'zod';

export const createCustomInquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  mobile: z
    .string()
    .trim()
    .regex(/^[+0-9\s-]{10,16}$/, 'Provide a valid 10–15 digit mobile number'),
  craftType: z.enum([
    'varmala-preservation',
    'nameplate',
    'platter-thali',
    'jewellery',
    'other-gift',
  ]),
  eventDate: z.string().trim().max(40).optional(),
  resinTone: z.string().trim().min(2).max(60),
  brief: z.string().trim().min(12, 'Please provide at least 12 characters').max(1500),
});

export type CreateCustomInquiryDto = z.infer<typeof createCustomInquirySchema>;
