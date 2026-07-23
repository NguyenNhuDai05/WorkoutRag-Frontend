import React, { createContext, useContext, useEffect, useState } from 'react';

import {
  preferencesStorage,
  type Language,
} from '@/shared/lib/preferencesStorage';

export type { Language } from '@/shared/lib/preferencesStorage';

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  text: (vietnamese: string, english: string) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(
    preferencesStorage.getLanguage,
  );

  const setLanguage = (nextLanguage: Language) => {
    preferencesStorage.setLanguage(nextLanguage);
    setLanguageState(nextLanguage);
  };

  useEffect(() => {
    document.documentElement.lang = language;
    document.title =
      language === 'vi'
        ? 'WorkoutRag - Trợ lý tập luyện thông minh'
        : 'WorkoutRag - Intelligent Fitness Assistant';
  }, [language]);

  const text = (vietnamese: string, english: string) =>
    language === 'vi' ? vietnamese : english;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, text }}>
      {children}
    </LanguageContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
