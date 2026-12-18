import { z } from 'zod';
import { objectIdSchema } from '../../utils/commonSchemas';

export const updateIdParamSchema = z.object({
  id: objectIdSchema('update ID'),
});

export const listUpdatesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(15),
  sessionId: objectIdSchema('session ID').optional(),
  tag: z.string().trim().min(1).max(30).optional(),
  q: z.string().trim().min(1).max(80).optional(),
});

export const createUpdateBodySchema = z.object({
  sessionId: objectIdSchema('session ID'),
  title: z
    .string()
    .trim()
    .max(120, 'Title must be at most 120 characters')
    .optional()
    .default(''),
  content: z
    .string()
    .trim()
    .min(3, 'Update content must be at least 3 characters')
    .max(2000, 'Update content must be at most 2000 characters'),
  tags: z
    .array(z.string().trim().min(1, 'Tag cannot be empty').max(30))
    .max(10, 'Maximum 10 tags allowed')
    .default([]),
});

export type UpdateIdParam = z.infer<typeof updateIdParamSchema>;
export type ListUpdatesQuery = z.infer<typeof listUpdatesQuerySchema>;
export type CreateUpdateInput = z.infer<typeof createUpdateBodySchema>;
