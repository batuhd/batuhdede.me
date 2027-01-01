"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import { MaintenanceNotice } from "@/components/maintenance-notice";
import { SiteHeader } from "@/components/site-header";
import { SkipLink } from "@/components/skip-link";

/**
 * Public sayfaların üst bloğu + içerik sütunu. Admin kendi düzenini kullanır
 * ve bakım modunda da açıktır.
 */
export function SiteChrome({
  children,
  isMaintenance,
}: {
  children: ReactNode;
  isMaintenance: boolean;
}) {
  // usePathname değil: Vercel ana sayfayı yenilerken yolu "/index" bildiriyor.
  // Ana sayfada segment null'dır.
  const segment = useSelectedLayoutSegment();
  if (segment === "admin") return children;

  const home = segment === null && !isMaintenance;

  return (
    <>
      <SkipLink />
      <SiteHeader home={home} segment={segment} />
      <main
        id="main-content"
        className={home ? undefined : "mx-auto max-w-[45rem] pb-24 pt-14"}
      >
        {isMaintenance ? <MaintenanceNotice /> : children}
      </main>
    </>
  );
}
