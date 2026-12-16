import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/600.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ToastProvider } from '@/components/ui';
import { StorefrontProvider } from '@/lib/storefrontContext';
import { ThemeProvider } from '@/lib/themeContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'Art Glamour — Handmade Resin Art Showcase & WhatsApp Commissions',
  description:
    'Handmade resin jewellery, wedding varmala preservation, custom nameplates, and ceremonial platters from Haldwani, Uttarakhand. Order directly on WhatsApp.',
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('art_glamour_theme');
    var dark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-canvas font-sans text-ink-primary antialiased transition-colors duration-300">
        <ThemeProvider>
          <ToastProvider>
            <StorefrontProvider>{children}</StorefrontProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
