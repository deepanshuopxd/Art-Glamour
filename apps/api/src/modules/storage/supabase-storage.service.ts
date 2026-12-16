import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseStorageService {
  private client: SupabaseClient | null = null;

  constructor(private readonly config: ConfigService) {}

  get supabaseUrl(): string {
    return this.config.get<string>('SUPABASE_URL', '').trim();
  }

  get bucketName(): string {
    return this.config.get<string>('STORAGE_BUCKET', 'art-glamour-media').trim();
  }

  get isConfigured(): boolean {
    const url = this.supabaseUrl;
    const secretKey = this.config.get<string>('SUPABASE_SECRET_KEY', '').trim();
    return (
      url.startsWith('https://') &&
      !url.includes('CHANGE_ME_PROJECT_REF') &&
      secretKey.length > 0 &&
      !secretKey.includes('REPLACE_WITH')
    );
  }

  private getAdminClient(): SupabaseClient | null {
    if (!this.isConfigured) {
      return null;
    }
    if (!this.client) {
      const secretKey = this.config.get<string>('SUPABASE_SECRET_KEY', '').trim();
      this.client = createClient(this.supabaseUrl, secretKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      });
    }
    return this.client;
  }

  async checkStorageStatus(): Promise<{
    provider: string;
    bucket: string;
    configured: boolean;
    connected: boolean;
    bucketReady: boolean;
  }> {
    const provider = this.config.get<string>('STORAGE_PROVIDER', 'local');
    const bucket = this.bucketName;
    const client = this.getAdminClient();
    if (!client) {
      return {
        provider,
        bucket,
        configured: false,
        connected: false,
        bucketReady: false,
      };
    }

    try {
      const { data, error } = await client.storage.listBuckets();
      if (error || !data) {
        return {
          provider,
          bucket,
          configured: true,
          connected: false,
          bucketReady: false,
        };
      }
      return {
        provider,
        bucket,
        configured: true,
        connected: true,
        bucketReady: data.some((item) => item.name === bucket),
      };
    } catch {
      return {
        provider,
        bucket,
        configured: true,
        connected: false,
        bucketReady: false,
      };
    }
  }

  getPublicMediaUrl(objectPath: string): string | null {
    const cleanPath = objectPath.replace(/^\/+/, '');
    if (!cleanPath || !this.supabaseUrl.startsWith('https://')) {
      return null;
    }
    return `${this.supabaseUrl}/storage/v1/object/public/${this.bucketName}/${cleanPath}`;
  }

  async createSignedMediaUploadUrl(
    objectPath: string,
  ): Promise<{ signedUrl: string; token: string; path: string; publicUrl: string } | null> {
    const client = this.getAdminClient();
    if (!client) {
      return null;
    }
    const cleanPath = objectPath.replace(/^\/+/, '');
    const { data, error } = await client.storage
      .from(this.bucketName)
      .createSignedUploadUrl(cleanPath);

    if (error || !data) {
      throw new Error(error?.message ?? 'Unable to generate signed upload URL.');
    }

    const publicUrl = this.getPublicMediaUrl(cleanPath) ?? '';
    return {
      signedUrl: data.signedUrl,
      token: data.token,
      path: data.path,
      publicUrl,
    };
  }
}
