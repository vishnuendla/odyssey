import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ResolvedTheme, ThemeMode, ThemePalette } from '../types';

export interface ThemePaletteMeta {
  id: ThemePalette;
  label: string;
  description: string;
  swatches: {
    bgLight: string;
    bgDark: string;
    primary: string;
    accent: string;
  };
}

export const THEME_PALETTES: ThemePaletteMeta[] = [
  {
    id: 'atlas',
    label: 'Atlas',
    description: 'Warm parchment, coastal teal & terracotta',
    swatches: {
      bgLight: '#F8F7F4',
      bgDark: '#161413',
      primary: '#21686E',
      accent: '#CE5927',
    },
  },
  {
    id: 'pine',
    label: 'Pine',
    description: 'Mineral stone, forest pine & warm ochre',
    swatches: {
      bgLight: '#F8F8F5',
      bgDark: '#121614',
      primary: '#2F6A4F',
      accent: '#CC7E1E',
    },
  },
  {
    id: 'ink',
    label: 'Ink',
    description: 'Gallery paper, deep cobalt & vermilion',
    swatches: {
      bgLight: '#FAFAFA',
      bgDark: '#121316',
      primary: '#304B88',
      accent: '#D63F29',
    },
  },
];

interface ThemeContextType {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  palette: ThemePalette;
  setTheme: (theme: ThemeMode) => void;
  setPalette: (palette: ThemePalette) => void;
  toggleTheme: () => void;
}

const THEME_STORAGE_KEY = 'odyssey-theme';
const PALETTE_STORAGE_KEY = 'odyssey-palette';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

const getSystemTheme = (): ResolvedTheme => {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const initialTheme = (): ThemeMode => {
  if (typeof window === 'undefined') return 'system';
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    return stored;
  }
  return 'system';
};

const initialPalette = (): ThemePalette => {
  if (typeof window === 'undefined') return 'atlas';
  const stored = window.localStorage.getItem(PALETTE_STORAGE_KEY);
  if (stored === 'atlas' || stored === 'pine' || stored === 'ink') {
    return stored;
  }
  return 'atlas';
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(initialTheme);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);
  const [palette, setPaletteState] = useState<ThemePalette>(initialPalette);

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return;
    const onChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme: ResolvedTheme = theme === 'system' ? systemTheme : theme;

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(resolvedTheme);
    root.style.colorScheme = resolvedTheme;
    root.dataset.palette = palette;

    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    window.localStorage.setItem(PALETTE_STORAGE_KEY, palette);

    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) {
      const active = THEME_PALETTES.find((entry) => entry.id === palette);
      if (active) {
        meta.content = resolvedTheme === 'dark' ? active.swatches.bgDark : active.swatches.bgLight;
      }
    }
  }, [theme, resolvedTheme, palette]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const setPalette = useCallback((next: ThemePalette) => {
    setPaletteState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const active = current === 'system' ? getSystemTheme() : current;
      return active === 'dark' ? 'light' : 'dark';
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, palette, setTheme, setPalette, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
