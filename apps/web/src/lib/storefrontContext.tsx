'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { apiFetch, type AuthUserSummary } from '@/lib/apiClient';

interface StorefrontContextValue {
  wishlistSlugs: string[];
  toggleWishlist: (slug: string) => boolean;
  isWishlisted: (slug: string) => boolean;
  customerUser: AuthUserSummary | null;
  authReady: boolean;
  setCustomerUser: (user: AuthUserSummary | null) => void;
  refreshSession: () => Promise<void>;
}

const WISHLIST_STORAGE_KEY = 'art_glamour_wishlist_v1';

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({ children }: { children: ReactNode }) {
  const [wishlistSlugs, setWishlistSlugs] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [customerUser, setCustomerUser] = useState<AuthUserSummary | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const refreshSession = useCallback(async () => {
    try {
      const res = await apiFetch<{ authenticated: boolean; user: AuthUserSummary | null }>(
        '/auth/session',
      );
      setCustomerUser(res.authenticated ? res.user : null);
    } catch {
      // Keep storefront resilient if API is unavailable
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    try {
      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) {
        const parsed = JSON.parse(savedWishlist) as string[];
        if (Array.isArray(parsed)) {
          setWishlistSlugs(parsed.filter((s) => typeof s === 'string' && s.length > 0));
        }
      }
    } catch {
      // Ignore corrupt browser local storage gracefully
    } finally {
      setHydrated(true);
    }
    void refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistSlugs));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [wishlistSlugs, hydrated]);

  const toggleWishlist = useCallback(
    (slug: string) => {
      const exists = wishlistSlugs.includes(slug);
      setWishlistSlugs((prev) =>
        exists ? prev.filter((item) => item !== slug) : [...prev, slug],
      );
      return !exists;
    },
    [wishlistSlugs],
  );

  const isWishlisted = useCallback(
    (slug: string) => wishlistSlugs.includes(slug),
    [wishlistSlugs],
  );

  const value = useMemo<StorefrontContextValue>(
    () => ({
      wishlistSlugs,
      toggleWishlist,
      isWishlisted,
      customerUser,
      authReady,
      setCustomerUser,
      refreshSession,
    }),
    [wishlistSlugs, toggleWishlist, isWishlisted, customerUser, authReady, refreshSession],
  );

  return (
    <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error('useStorefront must be used within a StorefrontProvider');
  }
  return ctx;
}
