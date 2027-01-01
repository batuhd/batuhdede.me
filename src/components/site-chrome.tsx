"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SkipLink } from "@/components/skip-link";

/** Public sayfaların üst bloğu + içerik sütunu. Admin kendi düzenini kullanır. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main
        id="main-content"
        className={
          pathname === "/" ? undefined : "mx-auto max-w-[45rem] pb-24 pt-14"
        }
      >
        {children}
      </main>
    </>
  );
}
