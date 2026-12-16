'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useToast } from '@/components/ui';
import { apiFetch, type AuthUserSummary } from '@/lib/apiClient';
import { useStorefront } from '@/lib/storefrontContext';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
          }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  endpoint: '/auth/google' | '/auth/admin/google';
  redirectTo: string;
  successTitle: string;
  onBusyChange?: (busy: boolean) => void;
  onError: (msg: string | null) => void;
}

export function GoogleSignInButton({
  endpoint,
  redirectTo,
  successTitle,
  onBusyChange,
  onError,
}: GoogleSignInButtonProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const { setCustomerUser } = useStorefront();
  const googleBtnRef = useRef<HTMLDivElement>(null);

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '';
  const isGoogleConfigured =
    Boolean(googleClientId) && !googleClientId.includes('REPLACE_WITH_GOOGLE_OAUTH_CLIENT_ID');

  useEffect(() => {
    if (!isGoogleConfigured || !googleBtnRef.current) return;

    const initAndRender = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async ({ credential }) => {
          if (!credential) return;
          try {
            onBusyChange?.(true);
            onError(null);
            const data = await apiFetch<{ user: AuthUserSummary }>(endpoint, {
              method: 'POST',
              body: JSON.stringify({ idToken: credential }),
            });
            if (endpoint === '/auth/google') {
              setCustomerUser(data.user);
            }
            pushToast({ tone: 'success', title: successTitle });
            router.push(redirectTo);
          } catch (err) {
            onError(err instanceof Error ? err.message : 'Google sign-in failed.');
          } finally {
            onBusyChange?.(false);
          }
        },
      });
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 320,
      });
    };

    if (window.google?.accounts?.id) {
      initAndRender();
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    if (existingScript) {
      existingScript.addEventListener('load', initAndRender);
      return () => existingScript.removeEventListener('load', initAndRender);
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.addEventListener('load', initAndRender);
    document.body.appendChild(script);

    return () => {
      script.removeEventListener('load', initAndRender);
    };
  }, [
    endpoint,
    googleClientId,
    isGoogleConfigured,
    onBusyChange,
    onError,
    pushToast,
    redirectTo,
    router,
    setCustomerUser,
    successTitle,
  ]);

  if (!isGoogleConfigured) {
    return (
      <div className="rounded-2xl border border-border-warm bg-cream p-4 text-xs leading-relaxed text-ink-secondary">
        <p className="font-semibold text-ink-primary">Google OAuth Client ID Not Configured</p>
        <p className="mt-1">
          Set <code className="font-mono">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> and{' '}
          <code className="font-mono">GOOGLE_CLIENT_ID</code> in <code className="font-mono">.env</code>{' '}
          to activate Google Sign-In.
        </p>
      </div>
    );
  }

  return <div ref={googleBtnRef} className="flex min-h-[44px] justify-center" />;
}
