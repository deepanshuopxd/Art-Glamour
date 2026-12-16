'use client';

import { Moon, Sun } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type ResinTheme = 'light' | 'dark';

interface ThemeContextValue {
  theme: ResinTheme;
  toggleTheme: () => void;
  setTheme: (theme: ResinTheme) => void;
}

const STORAGE_KEY = 'art_glamour_theme';
const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyThemeToDom(theme: ResinTheme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ResinTheme>('light');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        setThemeState(saved);
        applyThemeToDom(saved);
        return;
      }
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initial: ResinTheme = prefersDark ? 'dark' : 'light';
      setThemeState(initial);
      applyThemeToDom(initial);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setTheme = useCallback((next: ResinTheme) => {
    setThemeState(next);
    applyThemeToDom(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useResinTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useResinTheme must be used within ThemeProvider');
  }
  return ctx;
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useResinTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'light' ? 'Switch to dark obsidian resin theme' : 'Switch to light cream resin theme'}
      title={theme === 'light' ? 'Dark Resin Theme' : 'Light Cream Theme'}
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-warm bg-cream text-ink-primary transition-colors hover:bg-cream-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-resin-orange"
    >
      {theme === 'light' ? <Moon className="h-4 w-4 text-resin-orange-text" /> : <Sun className="h-4 w-4 text-resin-gold" />}
    </button>
  );
}
