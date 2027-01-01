"use client";

import { useState } from "react";
import { Copy, Check, Mail } from "lucide-react";
import { useLanguage } from "@/context/language-context";
import { useSiteData } from "@/context/site-data-context";
import { ContactForm } from "@/components/contact/contact-form";
import { isValidEmail } from "@/lib/utils";

export function ContactContent() {
  const { t, getLocalized } = useLanguage();
  const { contactEmails } = useSiteData();
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(email);
      setTimeout(() => setCopiedEmail(null), 2000);
    } catch (err) {
      console.error("Failed to copy email:", err);
    }
  };

  return (
    <div className="px-4">
      <h1 className="sr-only">{t("nav.contact")}</h1>

      {contactEmails.length > 0 && (
        <div className="space-y-3">
          {contactEmails.map((ce) => (
            <div key={ce.email} className="flex items-center gap-2.5">
              <a
                href={isValidEmail(ce.email) ? `mailto:${ce.email}` : undefined}
                className="flex min-w-0 flex-1 items-start gap-2.5 transition-colors duration-150 hover:text-foreground"
              >
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0">
                  {getLocalized(ce, "label") && (
                    <span className="block truncate text-sm text-foreground">
                      {getLocalized(ce, "label")}
                    </span>
                  )}
                  <span className="block truncate text-sm text-muted-foreground">
                    {ce.email}
                  </span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => handleCopyEmail(ce.email)}
                className="shrink-0 p-1.5 text-muted-foreground transition-colors duration-150 hover:text-foreground"
                aria-label={
                  copiedEmail === ce.email
                    ? t("common.copied")
                    : `${t("common.copy")}: ${ce.email}`
                }
              >
                {copiedEmail === ce.email ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8">
        <ContactForm />
      </div>
    </div>
  );
}
