
"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Languages } from 'lucide-react';
import ar from '@/locales/ar.json';
import en from '@/locales/en.json';

type Language = 'en' | 'ar';

type Translations = typeof en;

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: keyof Translations) => string;
}

const translations = { en, ar };

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const storedLang = localStorage.getItem('language') as Language;
    if (storedLang && ['en', 'ar'].includes(storedLang)) {
      setLanguage(storedLang);
    }
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
      document.documentElement.lang = language;
      document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
      localStorage.setItem('language', language);
    }
  }, [language, isMounted]);

  const t = useCallback((key: keyof Translations): string => {
    if (!isMounted) return ''; // Or return key as a fallback
    const langTranslations = translations[language] || translations.en;
    return langTranslations[key] || translations.en[key] || String(key);
  }, [language, isMounted]);
  
  const contextValue = useMemo(() => ({
    language,
    setLanguage,
    t,
  }), [language, t]);

  if (!isMounted) {
    return null; 
  }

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

export const LanguageSwitcher = () => {
    const { language, setLanguage } = useTranslation();

    const toggleLanguage = () => {
        const newLang = language === 'en' ? 'ar' : 'en';
        setLanguage(newLang);
    };

    return (
        <Button variant="ghost" size="icon" onClick={toggleLanguage} aria-label="Switch language">
            <Languages className="h-5 w-5" />
        </Button>
    );
};
