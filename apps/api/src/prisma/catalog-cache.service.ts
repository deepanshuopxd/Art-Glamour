import { Injectable } from '@nestjs/common';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

/**
 * Lightweight in-memory TTL cache for public storefront catalog reads.
 * Invalidated immediately when the owner creates, edits, or archives a product in Admin Dashboard,
 * avoiding multi-second cross-region database roundtrips on every SSR catalog request.
 */
@Injectable()
export class CatalogCacheService {
  private readonly store = new Map<string, CacheEntry<unknown>>();
  private readonly ttlMs = process.env.NODE_ENV === 'test' ? 0 : 60_000;

  get<T>(key: string): T | null {
    if (this.ttlMs <= 0) return null;
    const hit = this.store.get(key);
    if (!hit) return null;
    if (Date.now() > hit.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return hit.value as T;
  }

  set<T>(key: string, value: T): void {
    if (this.ttlMs <= 0) return;
    this.store.set(key, {
      value,
      expiresAt: Date.now() + this.ttlMs,
    });
  }

  invalidate(): void {
    this.store.clear();
  }
}
