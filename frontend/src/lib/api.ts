import type {
  ApiErrorResponse,
  ApiResponse,
  ApiSuccessResponse,
  HealthData,
} from '@/types/api';

const DEFAULT_API_BASE_URL = 'http://localhost:5000';

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured.trim().replace(/\/+$/, '');
  }
  return DEFAULT_API_BASE_URL;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export type TokenGetter = () => Promise<string | null>;

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  getToken?: TokenGetter;
}

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    (value as { success?: unknown }).success === false &&
    'error' in value &&
    typeof (value as { error?: unknown }).error === 'object' &&
    (value as { error?: unknown }).error !== null
  );
}

function isApiSuccessResponse<T>(value: unknown): value is ApiSuccessResponse<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    (value as { success?: unknown }).success === true &&
    'data' in value
  );
}

async function resolveBearerToken(getToken: TokenGetter): Promise<string> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const token = await getToken();
    if (token) {
      return token;
    }
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 150);
    });
  }

  throw new ApiClientError(
    401,
    'CLIENT_TOKEN_MISSING',
    'Clerk session token is unavailable. Please refresh or sign in again.'
  );
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<ApiSuccessResponse<T>> {
  const { body, getToken, headers: customHeaders, ...init } = options;
  const headers = new Headers(customHeaders);

  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (getToken) {
    const token = await resolveBearerToken(getToken);
    headers.set('Authorization', `Bearer ${token}`);
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const response = await fetch(`${getApiBaseUrl()}${normalizedPath}`, {
    ...init,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let parsed: ApiResponse<T> | unknown = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    parsed = (await response.json()) as unknown;
  }

  if (!response.ok) {
    if (isApiErrorResponse(parsed)) {
      throw new ApiClientError(
        response.status,
        parsed.error.code,
        parsed.error.message,
        parsed.error.details
      );
    }

    throw new ApiClientError(
      response.status,
      'HTTP_ERROR',
      `Request failed with status ${response.status}`
    );
  }

  if (!isApiSuccessResponse<T>(parsed)) {
    throw new ApiClientError(
      response.status,
      'INVALID_RESPONSE',
      'Unexpected API response format'
    );
  }

  return parsed;
}

export async function fetchHealth(): Promise<HealthData> {
  const res = await apiRequest<HealthData>('/health');
  return res.data;
}
