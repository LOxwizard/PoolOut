import { z } from 'zod';
import { objectIdSchema } from '../../utils/commonSchemas';

export const collaborationStatusSchema = z.enum([
  'pending',
  'accepted',
  'declined',
]);

export const collaborationIdParamSchema = z.object({
  id: objectIdSchema('collaboration request ID'),
});

export const createCollaborationBodySchema = z.object({
  sessionId: objectIdSchema('session ID'),
  roleAppliedFor: z
    .string()
    .trim()
    .max(60, 'Role must be at most 60 characters')
    .optional()
    .default(''),
  pitchMessage: z
    .string()
    .trim()
    .min(10, 'Pitch message must be at least 10 characters')
    .max(1000, 'Pitch message must be at most 1000 characters'),
});

export const listIncomingQuerySchema = z.object({
  sessionId: objectIdSchema('session ID').optional(),
  status: collaborationStatusSchema.optional(),
});

export const listOutgoingQuerySchema = z.object({
  status: collaborationStatusSchema.optional(),
});

export const respondCollaborationBodySchema = z.object({
  status: z.enum(['accepted', 'declined']),
});

export type CollaborationIdParam = z.infer<typeof collaborationIdParamSchema>;
export type CreateCollaborationInput = z.infer<
  typeof createCollaborationBodySchema
>;
export type ListIncomingQuery = z.infer<typeof listIncomingQuerySchema>;
export type ListOutgoingQuery = z.infer<typeof listOutgoingQuerySchema>;
export type RespondCollaborationInput = z.infer<
  typeof respondCollaborationBodySchema
>;
