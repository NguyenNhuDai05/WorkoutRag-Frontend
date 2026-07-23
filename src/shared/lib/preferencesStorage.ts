export type Theme = 'dark' | 'light';
export type Language = 'vi' | 'en';

const PREFERENCE_KEYS = {
  theme: 'workoutrag_theme',
  language: 'workoutrag_language',
} as const;

export const preferencesStorage = {
  getTheme: (): Theme =>
    localStorage.getItem(PREFERENCE_KEYS.theme) === 'light' ? 'light' : 'dark',

  setTheme: (theme: Theme) => {
    localStorage.setItem(PREFERENCE_KEYS.theme, theme);
  },

  getLanguage: (): Language =>
    localStorage.getItem(PREFERENCE_KEYS.language) === 'en' ? 'en' : 'vi',

  setLanguage: (language: Language) => {
    localStorage.setItem(PREFERENCE_KEYS.language, language);
  },
};
