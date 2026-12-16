'use client';

import { LogIn, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { STUDIO_WHATSAPP_NUMBER, STUDIO_WHATSAPP_URL } from '@art-glamour/shared';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui';
import { useStorefront } from '@/lib/storefrontContext';

interface StudioWhatsAppActionProps {
  href?: string;
  loggedInLabel?: string;
  loggedOutLabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  showNumberTag?: boolean;
}

/**
 * Gates direct WhatsApp query links (`wa.me`) strictly behind customer Google login.
 * Visitors who are not signed in only see the plain studio WhatsApp number and a sign-in link.
 */
export function StudioWhatsAppAction({
  href = STUDIO_WHATSAPP_URL,
  loggedInLabel = `Chat on WhatsApp (${STUDIO_WHATSAPP_NUMBER})`,
  loggedOutLabel = 'Sign In with Google for WhatsApp Query',
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  showNumberTag = false,
}: StudioWhatsAppActionProps) {
  const { customerUser } = useStorefront();

  if (customerUser) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={fullWidth ? 'block w-full' : 'inline-block'}
      >
        <Button
          variant={variant}
          size={size}
          className={fullWidth ? 'w-full' : undefined}
          leftIcon={<MessageCircle className="h-4 w-4" />}
        >
          {loggedInLabel}
        </Button>
      </a>
    );
  }

  return (
    <div className={fullWidth ? 'w-full space-y-2' : 'inline-flex flex-wrap items-center gap-3'}>
      <Link href="/login" className={fullWidth ? 'block w-full' : 'inline-block'}>
        <Button
          variant={variant}
          size={size}
          className={fullWidth ? 'w-full' : undefined}
          leftIcon={<LogIn className="h-4 w-4" />}
        >
          {loggedOutLabel}
        </Button>
      </Link>
      {showNumberTag && (
        <span className="text-xs font-medium text-ink-secondary">
          Studio WhatsApp: +91 {STUDIO_WHATSAPP_NUMBER}
        </span>
      )}
    </div>
  );
}
