import { z } from 'zod';

const optionSchema = z.object({
  text: z.string().min(1, 'Option text is required').max(200, 'Option text must be 200 characters or less'),
  display_order: z.number().int().positive('Display order must be a positive integer'),
});

export const createPollSchema = z.object({
  question: z.string().min(1, 'Question is required').max(500, 'Question must be 500 characters or less'),
  deadline: z.string().refine(
    (val) => new Date(val) > new Date(),
    'Deadline must be in the future',
  ),
  visibility: z.enum(['live', 'hidden']).default('live'),
  options: z
    .array(optionSchema)
    .min(2, 'At least 2 options are required')
    .max(20, 'Maximum 20 options allowed'),
});

export const updatePollSchema = createPollSchema;

export type CreatePollInput = z.infer<typeof createPollSchema>;
export type UpdatePollInput = z.infer<typeof updatePollSchema>;
