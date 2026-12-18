import { z } from 'zod';

export const updateFormSchema = z.object({
  sessionId: z.string().trim().min(1, 'Please select a project session'),
  title: z
    .string()
    .trim()
    .max(120, 'Title must be at most 120 characters'),
  content: z
    .string()
    .trim()
    .min(3, 'Update content must be at least 3 characters')
    .max(2000, 'Update content must be at most 2000 characters'),
  tags: z
    .array(z.string().trim().min(1).max(30))
    .max(10, 'Maximum 10 tags allowed'),
});

export type UpdateFormValues = z.infer<typeof updateFormSchema>;
