import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z
    .string()
    .trim()
    .min(1, 'MONGODB_URI is required')
    .default('mongodb://localhost:27017/poolout'),
  FRONTEND_ORIGIN: z
    .string()
    .trim()
    .min(1, 'FRONTEND_ORIGIN is required')
    .default('http://localhost:5173'),
  CLERK_PUBLISHABLE_KEY: z
    .string()
    .trim()
    .min(1, 'CLERK_PUBLISHABLE_KEY is required'),
  CLERK_SECRET_KEY: z
    .string()
    .trim()
    .min(1, 'CLERK_SECRET_KEY is required'),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const missingOrInvalid = parsedEnv.error.issues
    .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('; ');

  throw new Error(`Invalid environment configuration: ${missingOrInvalid}`);
}

export const env = parsedEnv.data;

export const allowedOrigins: string[] = env.FRONTEND_ORIGIN.split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter((origin) => origin.length > 0);

if (allowedOrigins.length === 0) {
  throw new Error(
    'Invalid environment configuration: FRONTEND_ORIGIN must include at least one valid origin'
  );
}

export const corsOriginOption: string | string[] =
  allowedOrigins.length === 1 && allowedOrigins[0]
    ? allowedOrigins[0]
    : allowedOrigins;

export type Env = typeof env;
