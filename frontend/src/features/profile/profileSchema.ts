import { z } from 'zod';

const optionalHttpUrl = z
  .string()
  .trim()
  .max(500, 'URL must be at most 500 characters')
  .refine(
    (value) => value === '' || /^https?:\/\/.+/.test(value),
    'URL must start with http:// or https://'
  );

export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Display name is required')
    .max(80, 'Display name must be at most 80 characters'),
  headline: z
    .string()
    .trim()
    .max(120, 'Headline must be at most 120 characters'),
  college: z
    .string()
    .trim()
    .min(1, 'College / institution is required')
    .max(120, 'College name must be at most 120 characters'),
  branch: z
    .string()
    .trim()
    .min(1, 'Branch / major is required')
    .max(80, 'Branch must be at most 80 characters'),
  graduationYear: z
    .string()
    .trim()
    .refine((value) => {
      if (value === '') {
        return true;
      }
      const parsed = Number(value);
      return Number.isInteger(parsed) && parsed >= 2000 && parsed <= 2040;
    }, 'Graduation year must be between 2000 and 2040'),
  skills: z
    .array(z.string().trim().min(1).max(40))
    .max(20, 'You can add up to 20 skills'),
  bio: z.string().trim().max(500, 'Bio must be at most 500 characters'),
  avatarUrl: optionalHttpUrl,
  github: optionalHttpUrl,
  linkedin: optionalHttpUrl,
  portfolio: optionalHttpUrl,
  x: optionalHttpUrl,
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
