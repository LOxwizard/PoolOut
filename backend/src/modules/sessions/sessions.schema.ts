import { z } from 'zod';
import { objectIdSchema } from '../../utils/commonSchemas';

export const sessionStatusSchema = z.enum(['open', 'in-progress', 'closed']);

export const sessionIdParamSchema = z.object({
  id: objectIdSchema('session ID'),
});

export const listSessionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  status: sessionStatusSchema.optional(),
  skill: z.string().trim().min(1).max(40).optional(),
  tech: z.string().trim().min(1).max(40).optional(),
  q: z.string().trim().min(1).max(80).optional(),
  leadId: objectIdSchema('lead ID').optional(),
});

export const createSessionBodySchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title must be at most 120 characters'),
  summary: z
    .string()
    .trim()
    .min(10, 'Summary must be at least 10 characters')
    .max(280, 'Summary must be at most 280 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(4000, 'Description must be at most 4000 characters'),
  techStack: z
    .array(z.string().trim().min(1, 'Tech item cannot be empty').max(40))
    .max(20, 'Maximum 20 tech stack items allowed')
    .default([]),
  neededRoles: z
    .array(z.string().trim().min(1, 'Role cannot be empty').max(60))
    .max(15, 'Maximum 15 open roles allowed')
    .default([]),
  neededSkills: z
    .array(z.string().trim().min(1, 'Skill cannot be empty').max(40))
    .max(20, 'Maximum 20 needed skills allowed')
    .default([]),
  status: z.enum(['open', 'in-progress']).default('open'),
});

export const updateSessionBodySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, 'Title must be at least 3 characters')
      .max(120, 'Title must be at most 120 characters')
      .optional(),
    summary: z
      .string()
      .trim()
      .min(10, 'Summary must be at least 10 characters')
      .max(280, 'Summary must be at most 280 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(4000, 'Description must be at most 4000 characters')
      .optional(),
    techStack: z
      .array(z.string().trim().min(1, 'Tech item cannot be empty').max(40))
      .max(20, 'Maximum 20 tech stack items allowed')
      .optional(),
    neededRoles: z
      .array(z.string().trim().min(1, 'Role cannot be empty').max(60))
      .max(15, 'Maximum 15 open roles allowed')
      .optional(),
    neededSkills: z
      .array(z.string().trim().min(1, 'Skill cannot be empty').max(40))
      .max(20, 'Maximum 20 needed skills allowed')
      .optional(),
    status: sessionStatusSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one session field must be provided',
  });

export type SessionIdParam = z.infer<typeof sessionIdParamSchema>;
export type ListSessionsQuery = z.infer<typeof listSessionsQuerySchema>;
export type CreateSessionInput = z.infer<typeof createSessionBodySchema>;
export type UpdateSessionInput = z.infer<typeof updateSessionBodySchema>;
