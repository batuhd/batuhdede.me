"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { translations, type Locale } from "@/config/translations";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  /** Sabit arayüz metni; çevirisi yoksa İngilizcesi. */
  t: (key: string) => string;
  /** Veritabanı alanı: `alan_dil` boşsa temel (EN) sütun. */
  getLocalized: (item: unknown, field: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const isLocale = (value: string | null): value is Locale =>
  value !== null && value in translations;

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("tr");

  // Sunucu Türkçe üretir; kayıtlı seçim ya da tarayıcı dili burada uygulanır.
  useEffect(() => {
    const saved = localStorage.getItem("locale");
    const browser = navigator.language.slice(0, 2).toLowerCase();
    const initial = [saved, browser].find(isLocale);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (initial) setLocaleState(initial);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    localStorage.setItem("locale", next);
  };

  const t = (key: string) =>
    translations[locale][key] || translations.en[key] || key;

  const getLocalized = (item: unknown, field: string, fallback = "") => {
    const record = (item ?? {}) as Record<string, unknown>;
    return String(record[`${field}_${locale}`] || record[field] || fallback);
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t, getLocalized }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
