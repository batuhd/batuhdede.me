"use client";

import { localeLabels, type Locale } from "@/config/translations";
import { useLanguage } from "@/context/language-context";
import { cn } from "@/lib/utils";

export function LanguagePicker() {
  const { locale, setLocale } = useLanguage();

  return (
    <div role="group" aria-label="Language" className="flex gap-3 text-[13px]">
      {(Object.keys(localeLabels) as Locale[]).map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={localeLabels[code]}
          aria-pressed={locale === code}
          onClick={() => setLocale(code)}
          className={cn(
            "min-h-10 transition-colors duration-150 hover:text-foreground",
            locale === code ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
