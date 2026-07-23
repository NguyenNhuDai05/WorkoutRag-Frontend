import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  preferencesStorage,
  type Theme,
} from '@/shared/lib/preferencesStorage';

export type { Theme } from '@/shared/lib/preferencesStorage';

type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(preferencesStorage.getTheme);

  const setTheme = (nextTheme: Theme) => {
    preferencesStorage.setTheme(nextTheme);
    setThemeState(nextTheme);
  };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
}
