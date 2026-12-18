import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { z } from 'zod';

export interface RequestValidationSchemas {
  body?: z.ZodType;
  params?: z.ZodType;
  query?: z.ZodType;
}

export function validate(schemas: RequestValidationSchemas): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as Request['params'];
      }

      if (schemas.query) {
        const parsedQuery = schemas.query.parse(req.query);
        // Express 5 defines `req.query` as a prototype getter; shadow it on this instance safely.
        Object.defineProperty(req, 'query', {
          value: parsedQuery,
          configurable: true,
          enumerable: true,
          writable: true,
        });
      }

      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
