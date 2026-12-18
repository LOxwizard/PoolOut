import { clerkMiddleware, getAuth, verifyToken } from '@clerk/express';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { env } from '../config/env';
import { findOrCreateUserByClerkId } from '../modules/users/users.service';
import { AppError } from '../utils/AppError';

export interface RequestAuthContext {
  clerkUserId: string;
  sessionId: string | null;
  userId: string;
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

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header !== 'string') {
    return null;
  }

  const trimmed = header.trim();
  if (!trimmed.toLowerCase().startsWith('bearer ')) {
    return null;
  }

  const token = trimmed.slice(7).trim();
  return token.length > 0 ? token : null;
}

async function resolveClerkIdentity(
  req: Request
): Promise<{ clerkUserId: string; sessionId: string | null } | null> {
  const auth = getAuth(req);
  if (auth.userId) {
    return {
      clerkUserId: auth.userId,
      sessionId: auth.sessionId ?? null,
    };
  }

  const bearerToken = extractBearerToken(req);
  if (!bearerToken) {
    if (env.NODE_ENV !== 'production') {
      console.warn('[auth] Missing Bearer token on protected route:', {
        method: req.method,
        path: req.originalUrl,
      });
    }
    return null;
  }

  try {
    const payload = await verifyToken(bearerToken, {
      secretKey: env.CLERK_SECRET_KEY,
    });
    if (!payload.sub) {
      return null;
    }
    return {
      clerkUserId: payload.sub,
      sessionId: typeof payload.sid === 'string' ? payload.sid : null,
    };
  } catch (error) {
    if (env.NODE_ENV !== 'production') {
      console.warn('[auth] Bearer token verification failed:', {
        method: req.method,
        path: req.originalUrl,
        reason: error instanceof Error ? error.message : 'Unknown error',
      });
    }
    return null;
  }
}

export const requireAuth: RequestHandler = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const identity = await resolveClerkIdentity(req);

    if (!identity) {
      next(new AppError(401, 'UNAUTHORIZED', 'Authentication required'));
      return;
    }

    const user = await findOrCreateUserByClerkId(identity.clerkUserId);

    req.authContext = {
      clerkUserId: identity.clerkUserId,
      sessionId: identity.sessionId,
      userId: user.id,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export function getAuthContext(req: Request): RequestAuthContext {
  if (!req.authContext) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
  }

  return req.authContext;
}
