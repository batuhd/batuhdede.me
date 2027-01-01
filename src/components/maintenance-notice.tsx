"use client";

import { HttpCat } from "@/components/http-cat";
import { useLanguage } from "@/context/language-context";

export function MaintenanceNotice() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center px-4 text-center">
      <HttpCat status={503} />
      <h1 className="mt-8 text-3xl font-light tracking-tight">
        {t("maintenance.title")}
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        {t("maintenance.description")}
      </p>
    </div>
  );
}
