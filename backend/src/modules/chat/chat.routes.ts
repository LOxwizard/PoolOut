import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  deleteChatRoomController,
  deleteMessageController,
  listChatRoomsController,
  listRoomMessagesController,
  openDmRoomController,
  openSessionChatRoomController,
} from './chat.controller';
import {
  deleteMessageQuerySchema,
  listMessagesQuerySchema,
  messageIdParamSchema,
  openDmBodySchema,
  roomIdParamSchema,
  sessionRoomParamSchema,
} from './chat.schema';

export const chatRouter = Router();

chatRouter.get('/rooms', requireAuth, listChatRoomsController);
chatRouter.post(
  '/dm',
  requireAuth,
  validate({ body: openDmBodySchema }),
  openDmRoomController
);
chatRouter.post(
  '/sessions/:sessionId',
  requireAuth,
  validate({ params: sessionRoomParamSchema }),
  openSessionChatRoomController
);
chatRouter.get(
  '/rooms/:roomId/messages',
  requireAuth,
  validate({ params: roomIdParamSchema, query: listMessagesQuerySchema }),
  listRoomMessagesController
);
chatRouter.delete(
  '/rooms/:roomId',
  requireAuth,
  validate({ params: roomIdParamSchema }),
  deleteChatRoomController
);
chatRouter.delete(
  '/messages/:messageId',
  requireAuth,
  validate({ params: messageIdParamSchema, query: deleteMessageQuerySchema }),
  deleteMessageController
);
