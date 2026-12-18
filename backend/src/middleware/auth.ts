import { clerkMiddleware, getAuth } from '@clerk/express';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export interface RequestAuthContext {
  clerkUserId: string;
  sessionId: string | null;
  /** Populated once the local MongoDB User record is lazily synced by the users module. */
  userId?: string;
}

declare global {
  namespace Express {
    interface Request {
      authContext?: RequestAuthContext;
    }
  }
}

export interface AuthenticatedRequest extends Request {
  authContext: RequestAuthContext;
}

export const clerkAuthMiddleware: RequestHandler = clerkMiddleware({
  publishableKey: env.CLERK_PUBLISHABLE_KEY,
  secretKey: env.CLERK_SECRET_KEY,
});

export const requireAuth: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const auth = getAuth(req);

  if (!auth.userId) {
    next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
    return;
  }

  req.authContext = {
    clerkUserId: auth.userId,
    sessionId: auth.sessionId ?? null,
  };

  next();
};

export function getAuthContext(req: Request): RequestAuthContext {
  if (!req.authContext) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }

  return req.authContext;
}
