import React, { createContext, useContext, useEffect, useState } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from './translations';
import { api } from '../services/api';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string, fallback?: string) => string;
  fontScale: number;
  setFontScale: React.Dispatch<React.SetStateAction<number>>;
  highContrast: boolean;
  setHighContrast: React.Dispatch<React.SetStateAction<boolean>>;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('naita_lang');
    return saved === 'si' || saved === 'ta' ? saved : 'en';
  });
  const [overrides, setOverrides] = useState<Record<string, Record<string, string>>>({});
  const [fontScale, setFontScale] = useState<number>(100);
  const [highContrast, setHighContrast] = useState<boolean>(false);

  useEffect(() => {
    api
      .getTranslations()
      .then((data) => setOverrides(data))
      .catch(() => {
        // Use built-in dictionary if overrides fail
      });
  }, []);

  useEffect(() => {
    localStorage.setItem('naita_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}%`;
  }, [fontScale]);

  useEffect(() => {
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [highContrast]);

  const setLang = (next: Language) => {
    setLangState(next);
  };

  const t = (key: string, fallback?: string): string => {
    return (
      overrides[lang]?.[key] ||
      TRANSLATIONS[lang]?.[key] ||
      TRANSLATIONS.en[key] ||
      fallback ||
      key
    );
  };

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, t, fontScale, setFontScale, highContrast, setHighContrast }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
