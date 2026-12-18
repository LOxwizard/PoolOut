import { z } from 'zod';

export const userIdParamSchema = z.object({
  id: z.string().trim().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID'),
});

export const updateProfileBodySchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(80).optional(),
    avatarUrl: z
      .string()
      .trim()
      .max(500)
      .refine(
        (val) => val === '' || /^https?:\/\/.+/.test(val),
        'Avatar URL must be a valid http/https URL'
      )
      .optional(),
    college: z.string().trim().max(120).optional(),
    branch: z.string().trim().max(80).optional(),
    graduationYear: z.number().int().min(2000).max(2040).nullable().optional(),
    skills: z
      .array(z.string().trim().min(1, 'Skill cannot be empty').max(40))
      .max(20, 'Maximum 20 skills allowed')
      .optional(),
    bio: z.string().trim().max(500).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one profile field must be provided',
  });

export type UserIdParam = z.infer<typeof userIdParamSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileBodySchema>;
