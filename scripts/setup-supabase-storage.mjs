import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');
const rootEnvPath = path.join(rootDir, '.env');
if (fs.existsSync(rootEnvPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(rootEnvPath);
}

const requireFromApi = createRequire(path.join(rootDir, 'apps', 'api', 'package.json'));
const { createClient } = requireFromApi('@supabase/supabase-js');

const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
const secretKey = (process.env.SUPABASE_SECRET_KEY || '').trim();
const bucketName = (process.env.STORAGE_BUCKET || 'art-glamour-media').trim();

if (!supabaseUrl || !secretKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY in .env');
  process.exit(1);
}

const client = createClient(supabaseUrl, secretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const bucketOptions = {
  public: true,
  fileSizeLimit: 50 * 1024 * 1024, // 50 MiB
  allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'video/webm'],
};

const { data: buckets, error: listErr } = await client.storage.listBuckets();
if (listErr) {
  console.error('Failed to list storage buckets:', listErr.message);
  process.exit(1);
}

const existing = buckets.find((b) => b.name === bucketName);
if (!existing) {
  const { error: createErr } = await client.storage.createBucket(bucketName, bucketOptions);
  if (createErr) {
    console.error(`Failed to create bucket "${bucketName}":`, createErr.message);
    process.exit(1);
  }
  console.log(`Created Supabase Storage bucket "${bucketName}" (public=true, max=50MiB).`);
} else {
  const { error: updateErr } = await client.storage.updateBucket(bucketName, bucketOptions);
  if (updateErr) {
    console.error(`Failed to update bucket "${bucketName}":`, updateErr.message);
    process.exit(1);
  }
  console.log(`Verified & synced Supabase Storage bucket "${bucketName}" (public=true, max=50MiB).`);
}
