import { z } from 'zod';

export const orderIdParamSchema = z.string().uuid('Invalid order identifier');

export const createCancellationRequestSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, 'Please provide a brief cancellation reason (at least 5 characters)')
    .max(500, 'Cancellation reason cannot exceed 500 characters'),
});

export type CreateCancellationRequestDto = z.infer<
  typeof createCancellationRequestSchema
>;
