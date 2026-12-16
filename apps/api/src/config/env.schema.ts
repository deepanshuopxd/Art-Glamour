import { z } from 'zod';

const DEV_FALLBACK_SECRET = 'dev-only-insecure-secret-change-in-production-min-32';
const ADMIN_ALLOWLIST_PLACEHOLDERS = new Set(['owner1@gmail.com', 'owner2@gmail.com']);

export function parseAllowedAdminEmails(raw?: string): string[] {
  if (!raw) return [];
  const unique = new Set<string>();
  for (const part of raw.split(',')) {
    const email = part.trim().toLowerCase();
    if (!email || ADMIN_ALLOWLIST_PLACEHOLDERS.has(email) || email.includes('REPLACE_WITH')) {
      continue;
    }
    unique.add(email);
  }
  return Array.from(unique);
}

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    CORS_ORIGIN: z.string().default('http://localhost:3000'),
    DATABASE_URL: z.string().optional(),
    DIRECT_URL: z.string().optional(),
    SUPABASE_URL: z.string().optional(),
    SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
    SUPABASE_JWKS_URL: z.string().optional(),
    SUPABASE_SECRET_KEY: z.string().optional(),
    STORAGE_PROVIDER: z.enum(['local', 'supabase', 'r2']).default('local'),
    STORAGE_BUCKET: z.string().default('art-glamour-media'),
    CURRENCY_CODE: z.literal('INR').default('INR'),
    SESSION_SECRET: z.string().default(DEV_FALLBACK_SECRET),
    SESSION_COOKIE_NAME: z.string().default('ag_session'),
    ADMIN_SESSION_COOKIE_NAME: z.string().default('ag_admin_session'),
    SESSION_TTL_HOURS: z.coerce.number().int().positive().default(168),
    ADMIN_SESSION_TTL_HOURS: z.coerce.number().int().positive().default(12),
    GOOGLE_CLIENT_ID: z.string().optional(),
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().optional(),
    ADMIN_ALLOWED_EMAILS: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    const serverGoogleId = env.GOOGLE_CLIENT_ID?.trim() ?? '';
    const publicGoogleId = env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? '';
    const isRealGoogleId =
      serverGoogleId.length > 0 &&
      !serverGoogleId.includes('REPLACE_WITH_GOOGLE_OAUTH_CLIENT_ID');

    if (isRealGoogleId && !serverGoogleId.endsWith('.apps.googleusercontent.com')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['GOOGLE_CLIENT_ID'],
        message: 'GOOGLE_CLIENT_ID must be a valid *.apps.googleusercontent.com Web Client ID',
      });
    }

    if (
      isRealGoogleId &&
      publicGoogleId.length > 0 &&
      !publicGoogleId.includes('REPLACE_WITH_GOOGLE_OAUTH_CLIENT_ID') &&
      publicGoogleId !== serverGoogleId
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['NEXT_PUBLIC_GOOGLE_CLIENT_ID'],
        message: 'NEXT_PUBLIC_GOOGLE_CLIENT_ID must match GOOGLE_CLIENT_ID',
      });
    }

    const adminEmails = parseAllowedAdminEmails(env.ADMIN_ALLOWED_EMAILS);
    if (adminEmails.length > 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ADMIN_ALLOWED_EMAILS'],
        message: 'ADMIN_ALLOWED_EMAILS may authorize at most 2 specific Gmail accounts',
      });
    }
    for (const email of adminEmails) {
      if (!/^[^\s@]+@gmail\.com$/.test(email)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['ADMIN_ALLOWED_EMAILS'],
          message: `Admin allowlist supports Gmail addresses only (invalid: "${email}")`,
        });
      }
    }

    if (env.NODE_ENV === 'production') {
      if (env.SESSION_SECRET.length < 32 || env.SESSION_SECRET === DEV_FALLBACK_SECRET) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['SESSION_SECRET'],
          message: 'Production SESSION_SECRET must be at least 32 characters and non-default',
        });
      }
    }
  });

export type ApiEnvConfig = z.infer<typeof envSchema>;

export function validateApiEnv(raw: Record<string, unknown>): ApiEnvConfig {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid API environment configuration: ${details}`);
  }
  return parsed.data;
}
