"use client";

import { ExternalLink, Github, Layers, Palette, Languages } from "lucide-react";
import { useLanguage } from "@/context/language-context";

function TechStackRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 bg-card border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

export default function CreditsPage() {
  const { t } = useLanguage();

  return (
    <div className="px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-light tracking-tight">
          {t("credits.title")}
        </h1>
        <p className="text-muted-foreground mt-2 leading-relaxed">
          {t("credits.subtitle")}
        </p>
      </div>

      <div className="space-y-6">
        <a
          href="https://github.com/batuhd/batuhdede.me"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-4 p-4 bg-card border hover:border-primary/50 transition-all"
        >
          <div className="w-12 h-12 bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <Github className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium">{t("credits.sourceCode")}</p>
            <p className="text-sm text-muted-foreground truncate">
              {t("credits.sourceCodeDesc")}
            </p>
          </div>
          <ExternalLink className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
        </a>

        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Layers className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">
              {t("credits.techStack")}
            </span>
          </div>
          <div className="grid gap-2">
            <TechStackRow
              label={t("credits.tech.frontend")}
              value="Next.js 16 · React 19 · TypeScript 5"
            />
            <TechStackRow
              label={t("credits.tech.styling")}
              value="Tailwind CSS 4 · Motion 12"
            />
            <TechStackRow
              label={t("credits.tech.database")}
              value="Supabase PostgreSQL + Auth + RLS"
            />
            <TechStackRow
              label={t("credits.tech.auth")}
              value="Supabase Auth · Cloudflare Turnstile"
            />
            <TechStackRow
              label={t("credits.tech.forms")}
              value="Zod · Sonner"
            />
            <TechStackRow
              label={t("credits.tech.icons")}
              value="Lucide React"
            />
            <TechStackRow
              label={t("credits.tech.security")}
              value="RLS · Middleware · CSP · Turnstile"
            />
            <TechStackRow label={t("credits.tech.hosting")} value="Vercel" />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Palette className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">
              {t("credits.typography")}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="p-3 bg-card border text-center">
              <p className="font-medium text-sm">Geist Sans</p>
              <p className="text-xs text-muted-foreground">Body</p>
            </div>
            <div className="p-3 bg-card border text-center">
              <p className="font-medium text-sm">Geist Mono</p>
              <p className="text-xs text-muted-foreground">Code</p>
            </div>
            <a
              href="https://www.atypography.com/product-page/epetri"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-card border text-center hover:border-primary/50 transition-colors group"
            >
              <p className="font-medium text-sm group-hover:text-primary transition-colors">
                Epetri
              </p>
              <p className="text-xs text-muted-foreground">Logo</p>
            </a>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed mt-2">
            {t("credits.typo.logoNote")}
          </p>
        </div>

        <div className="p-4 bg-card border">
          <div className="flex items-center gap-2 mb-2">
            <Languages className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">
              {t("credits.translationTitle")}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            {t("credits.translationNote")}
          </p>
        </div>

        <p className="text-center text-sm text-muted-foreground pt-4">
          {t("credits.footer")}
        </p>
      </div>
    </div>
  );
}
