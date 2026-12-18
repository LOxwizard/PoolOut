import type { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { sendError } from '../utils/apiResponse';

interface MongoDuplicateKeyError {
  code: number;
  keyPattern?: Record<string, unknown>;
}

function isMongoDuplicateKeyError(err: unknown): err is MongoDuplicateKeyError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 11000
  );
}

function isJsonSyntaxError(err: unknown): err is SyntaxError {
  return (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: unknown }).status === 400 &&
    'body' in err
  );
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof AppError) {
    sendError(res, err.statusCode, err.code, err.message, err.details);
    return;
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      path: issue.path.map(String).join('.'),
      message: issue.message,
      code: issue.code,
    }));

    sendError(res, 400, 'VALIDATION_ERROR', 'Request validation failed', details);
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((fieldErr) => ({
      path: fieldErr.path,
      message: fieldErr.message,
    }));

    sendError(res, 400, 'VALIDATION_ERROR', 'Database validation failed', details);
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    sendError(res, 400, 'INVALID_ID', `Invalid value for ${err.path}`);
    return;
  }

  if (isMongoDuplicateKeyError(err)) {
    const conflictFields = err.keyPattern ? Object.keys(err.keyPattern) : undefined;
    sendError(
      res,
      409,
      'DUPLICATE_RESOURCE',
      'Resource already exists',
      conflictFields ? { fields: conflictFields } : undefined
    );
    return;
  }

  if (isJsonSyntaxError(err)) {
    sendError(res, 400, 'INVALID_JSON', 'Malformed JSON request body');
    return;
  }

  console.error('[error] Unhandled error:', err);

  const message =
    env.NODE_ENV === 'production'
      ? 'An unexpected error occurred'
      : err instanceof Error
        ? err.message
        : 'An unexpected error occurred';

  sendError(res, 500, 'INTERNAL_SERVER_ERROR', message);
};
