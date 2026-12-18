import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  createCollaborationController,
  listIncomingController,
  listOutgoingController,
  respondCollaborationController,
} from './collaborations.controller';
import {
  collaborationIdParamSchema,
  createCollaborationBodySchema,
  listIncomingQuerySchema,
  listOutgoingQuerySchema,
  respondCollaborationBodySchema,
} from './collaborations.schema';

export const collaborationsRouter = Router();

collaborationsRouter.post(
  '/',
  requireAuth,
  validate({ body: createCollaborationBodySchema }),
  createCollaborationController
);
collaborationsRouter.get(
  '/outgoing',
  requireAuth,
  validate({ query: listOutgoingQuerySchema }),
  listOutgoingController
);
collaborationsRouter.get(
  '/incoming',
  requireAuth,
  validate({ query: listIncomingQuerySchema }),
  listIncomingController
);
collaborationsRouter.patch(
  '/:id',
  requireAuth,
  validate({
    params: collaborationIdParamSchema,
    body: respondCollaborationBodySchema,
  }),
  respondCollaborationController
);
