import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  listChatRoomsController,
  listRoomMessagesController,
  openDmRoomController,
  openSessionChatRoomController,
} from './chat.controller';
import {
  listMessagesQuerySchema,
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
