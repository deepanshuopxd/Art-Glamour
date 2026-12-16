export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

function resolveClientFetchBaseUrl(): string {
  if (typeof window === 'undefined') {
    return API_BASE_URL;
  }
  // In local development, proxy via same-origin Next.js /api/v1 rewrite to avoid localhost/127.0.0.1 CORS or port mismatches
  try {
    const configured = new URL(API_BASE_URL);
    if (
      configured.hostname === 'localhost' ||
      configured.hostname === '127.0.0.1'
    ) {
      return '/api/v1';
    }
  } catch {
    return '/api/v1';
  }
  return API_BASE_URL;
}

export interface ApiErrorPayload {
  statusCode: number;
  code: string;
  message: string;
  details?: Record<string, unknown>;
  errors?: Array<{ field: string; message: string }>;
}

export class ApiRequestError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: Record<string, unknown>;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.statusCode = payload.statusCode;
    this.code = payload.code;
    this.details = payload.details;
  }
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const baseUrl = resolveClientFetchBaseUrl();
  let res: Response;
  try {
    res = await fetch(`${baseUrl}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiRequestError({
      statusCode: 503,
      code: 'API_UNREACHABLE',
      message:
        "Cannot connect to the Art Glamour API server on port 4000. Start it with 'npm run dev' (all-in-one) or 'npm run dev:api' in a second terminal.",
    });
  }

  const contentType = res.headers.get('content-type') ?? '';
  const body = contentType.includes('application/json')
    ? ((await res.json().catch(() => ({}))) as Partial<ApiErrorPayload> & T)
    : ({} as Partial<ApiErrorPayload> & T);

  if (!res.ok) {
    const proxyFailure = res.status >= 500 && !body.code;
    throw new ApiRequestError({
      statusCode: body.statusCode ?? res.status,
      code: body.code ?? (proxyFailure ? 'API_UNREACHABLE' : 'REQUEST_FAILED'),
      message:
        body.message ??
        (proxyFailure
          ? "Cannot reach the Art Glamour API server on port 4000. Make sure 'npm run dev' or 'npm run dev:api' is running."
          : 'Request could not be completed.'),
      details: body.details,
      errors: body.errors,
    });
  }

  return body as T;
}

export interface AuthUserSummary {
  id: string;
  name: string | null;
  email: string;
  role: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
  providers: Array<'GOOGLE'>;
}

export interface CustomerOrderRecord {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerName: string | null;
  productId: string | null;
  productSummary: string;
  totalPaise: number;
  currency: string;
  status:
    | 'ORDER_PLACED'
    | 'ORDER_CONFIRMED'
    | 'IN_PRODUCTION'
    | 'READY_FOR_DISPATCH'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'CANCELLED';
  estimatedDeliveryAt: string | null;
  customerNotes: string | null;
  createdAt: string;
  updatedAt: string;
  product?: { slug: string; title: string } | null;
  statusHistory: Array<{
    id: string;
    fromStatus: string | null;
    toStatus: string;
    note: string | null;
    createdAt: string;
  }>;
  cancellationRequests: Array<{
    id: string;
    reason: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    decisionReason: string | null;
    reviewedAt: string | null;
    createdAt: string;
  }>;
}
