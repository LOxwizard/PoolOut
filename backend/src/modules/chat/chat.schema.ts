import { z } from 'zod';
import { objectIdSchema } from '../../utils/commonSchemas';

export const roomIdParamSchema = z.object({
  roomId: objectIdSchema('room ID'),
});

export const messageIdParamSchema = z.object({
  messageId: objectIdSchema('message ID'),
});

export const deleteMessageQuerySchema = z.object({
  scope: z.enum(['me', 'everyone']).default('me'),
});

export const sessionRoomParamSchema = z.object({
  sessionId: objectIdSchema('session ID'),
});

export const openDmBodySchema = z.object({
  recipientId: objectIdSchema('recipient ID'),
});

export const listMessagesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export const socketRoomPayloadSchema = z.object({
  roomId: objectIdSchema('room ID'),
});

export const socketMessageSendSchema = z.object({
  roomId: objectIdSchema('room ID'),
  content: z
    .string()
    .trim()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message must be at most 2000 characters'),
});

export type RoomIdParam = z.infer<typeof roomIdParamSchema>;
export type MessageIdParam = z.infer<typeof messageIdParamSchema>;
export type DeleteMessageQuery = z.infer<typeof deleteMessageQuerySchema>;
export type SessionRoomParam = z.infer<typeof sessionRoomParamSchema>;
export type OpenDmInput = z.infer<typeof openDmBodySchema>;
export type ListMessagesQuery = z.infer<typeof listMessagesQuerySchema>;
