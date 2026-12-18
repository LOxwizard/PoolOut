import { z } from 'zod';

export const sessionStatusValues = ['open', 'in-progress', 'closed'] as const;

export const sessionFormSchema = z.object({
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
    .array(z.string().trim().min(1).max(40))
    .max(20, 'Maximum 20 tech stack items allowed'),
  neededRoles: z
    .array(z.string().trim().min(1).max(60))
    .max(15, 'Maximum 15 open roles allowed'),
  neededSkills: z
    .array(z.string().trim().min(1).max(40))
    .max(20, 'Maximum 20 needed skills allowed'),
  status: z.enum(sessionStatusValues),
});

export type SessionFormValues = z.infer<typeof sessionFormSchema>;
