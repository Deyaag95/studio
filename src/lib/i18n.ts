"use client";

import React, { createContext, useContext, useMemo } from 'react';
import en from '@/locales/en.json';

type Translations = typeof en;

interface LanguageContextType {
  t: (key: keyof Translations) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations: Translations = en;

const t = (key: keyof Translations): string => {
  return translations[key] || String(key);
};

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const contextValue = useMemo(() => ({ t }), []);

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};
