import { z } from 'zod';
import { objectIdSchema } from '../../utils/commonSchemas';

export const connectionStatusSchema = z.enum([
  'pending',
  'accepted',
  'declined',
]);

export const connectionIdParamSchema = z.object({
  id: objectIdSchema('connection ID'),
});

export const connectionUserParamSchema = z.object({
  userId: objectIdSchema('user ID'),
});

export const createConnectionBodySchema = z.object({
  recipientId: objectIdSchema('recipient ID'),
});

export const listConnectionsQuerySchema = z.object({
  status: connectionStatusSchema.optional(),
});

export const respondConnectionBodySchema = z.object({
  status: z.enum(['accepted', 'declined']),
});

export type ConnectionIdParam = z.infer<typeof connectionIdParamSchema>;
export type ConnectionUserParam = z.infer<typeof connectionUserParamSchema>;
export type CreateConnectionInput = z.infer<typeof createConnectionBodySchema>;
export type ListConnectionsQuery = z.infer<typeof listConnectionsQuerySchema>;
export type RespondConnectionInput = z.infer<typeof respondConnectionBodySchema>;
