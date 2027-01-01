"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { HttpCat } from "@/components/http-cat";
import { useLanguage } from "@/context/language-context";

/** Bakım modunda içerik yerine bakım ekranı gösterir; admin her zaman açıktır. */
export function MaintenanceGuard({
  children,
  isMaintenance,
}: {
  children: ReactNode;
  isMaintenance: boolean;
}) {
  const pathname = usePathname();
  const { t } = useLanguage();

  if (!isMaintenance || pathname.startsWith("/admin")) return children;

  return (
    <div className="flex flex-col items-center px-4 pb-24 text-center">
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
