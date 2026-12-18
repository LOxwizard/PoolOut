import { z } from 'zod';

export const collaborationFormSchema = z.object({
  roleAppliedFor: z
    .string()
    .trim()
    .max(60, 'Role must be at most 60 characters'),
  pitchMessage: z
    .string()
    .trim()
    .min(10, 'Pitch message must be at least 10 characters')
    .max(1000, 'Pitch message must be at most 1000 characters'),
});

export type CollaborationFormValues = z.infer<typeof collaborationFormSchema>;
