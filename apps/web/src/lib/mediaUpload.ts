import { apiFetch } from '@/lib/apiClient';

/**
 * Uploads an image or video file directly to Supabase Storage (`art-glamour-media`)
 * using a server-issued signed upload URL protected by AdminGuard.
 */
export async function uploadStudioMediaFile(file: File): Promise<string> {
  const signed = await apiFetch<{ signedUrl: string; publicUrl: string }>(
    '/admin/media/signed-upload',
    {
      method: 'POST',
      body: JSON.stringify({ fileName: file.name, contentType: file.type }),
    },
  );
  const putRes = await fetch(signed.signedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  });
  if (!putRes.ok) {
    throw new Error('Upload to Supabase Storage failed.');
  }
  return signed.publicUrl;
}
