import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');
const rootEnvPath = path.join(rootDir, '.env');
if (fs.existsSync(rootEnvPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(rootEnvPath);
}

const requireFromApi = createRequire(path.join(rootDir, 'apps', 'api', 'package.json'));
const { PrismaClient } = requireFromApi('@prisma/client');
const { createClient } = requireFromApi('@supabase/supabase-js');

const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
const publishableKey = (process.env.SUPABASE_PUBLISHABLE_KEY || '').trim();
const secretKey = (process.env.SUPABASE_SECRET_KEY || '').trim();
const dbUrl = (process.env.DATABASE_URL || '').trim();

const hasPlaceholderPassword =
  !dbUrl ||
  dbUrl.includes('[YOUR-DATABASE-PASSWORD]') ||
  dbUrl.includes('CHANGE_ME_DB_PASSWORD') ||
  dbUrl.includes('CHANGE_ME_PROJECT_REF');

console.log('--- Art Glamour Supabase Connection Check ---');
console.log('SUPABASE_URL configured:', Boolean(supabaseUrl && !supabaseUrl.includes('CHANGE_ME')));
console.log('SUPABASE_PUBLISHABLE_KEY configured:', Boolean(publishableKey && !publishableKey.includes('REPLACE_WITH')));
console.log('SUPABASE_SECRET_KEY configured:', Boolean(secretKey && !secretKey.includes('REPLACE_WITH')));
console.log('DATABASE_URL password provided:', !hasPlaceholderPassword);

if (supabaseUrl && publishableKey) {
  try {
    const authHealthRes = await fetch(`${supabaseUrl}/auth/v1/health`);
    console.log('Hosted Supabase API reachable (HTTP status):', authHealthRes.status);
  } catch (err) {
    console.log('Hosted Supabase HTTPS check failed:', err instanceof Error ? err.message : String(err));
  }
}

if (supabaseUrl && secretKey) {
  const adminClient = createClient(supabaseUrl, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: buckets, error } = await adminClient.storage.listBuckets();
  if (error) {
    console.log('Supabase Storage check failed:', error.message);
  } else {
    console.log(
      'Supabase Storage connected! Buckets:',
      buckets.map((b) => `${b.name} (${b.public ? 'public' : 'private'})`).join(', ') || '(none yet)',
    );
  }
} else {
  console.log('Supabase Storage admin check skipped until SUPABASE_SECRET_KEY is added to .env.');
}

if (hasPlaceholderPassword) {
  console.log('PostgreSQL check skipped until [YOUR-DATABASE-PASSWORD] is replaced in .env.');
  process.exit(0);
}

const prisma = new PrismaClient();
try {
  const tables = await prisma.$queryRaw`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
    ORDER BY tablename ASC
  `;
  console.log('PostgreSQL connected! Public tables count:', tables.length);
  console.log(
    'Public tables:',
    tables.map((t) => t.tablename).join(', ') || '(empty - no tables in public schema yet)',
  );
} catch (err) {
  console.error('PostgreSQL connection error:', err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
