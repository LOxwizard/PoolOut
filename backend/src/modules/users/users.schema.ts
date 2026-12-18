import { z } from 'zod';
import { objectIdSchema } from '../../utils/commonSchemas';

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => val === '' || /^https?:\/\/.+/.test(val),
    'URL must start with http:// or https://'
  );

export const userIdParamSchema = z.object({
  id: objectIdSchema('user ID'),
});

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  q: z.string().trim().min(1).max(80).optional(),
  skill: z.string().trim().min(1).max(40).optional(),
});

export const socialLinksBodySchema = z.object({
  github: optionalHttpUrlSchema.optional(),
  linkedin: optionalHttpUrlSchema.optional(),
  portfolio: optionalHttpUrlSchema.optional(),
  x: optionalHttpUrlSchema.optional(),
});

export const updateProfileBodySchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(80).optional(),
    avatarUrl: optionalHttpUrlSchema.optional(),
    headline: z.string().trim().max(120).optional(),
    college: z.string().trim().max(120).optional(),
    branch: z.string().trim().max(80).optional(),
    graduationYear: z.number().int().min(2000).max(2040).nullable().optional(),
    skills: z
      .array(z.string().trim().min(1, 'Skill cannot be empty').max(40))
      .max(20, 'Maximum 20 skills allowed')
      .optional(),
    bio: z.string().trim().max(500).optional(),
    socialLinks: socialLinksBodySchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one profile field must be provided',
  });

export type UserIdParam = z.infer<typeof userIdParamSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileBodySchema>;
