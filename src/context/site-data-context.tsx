"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { PublicSiteData } from "@/lib/data";

const SiteDataContext = createContext<PublicSiteData>({
  aboutMe: null,
  socialLinks: [],
  contactEmails: [],
});

export function SiteDataProvider({
  children,
  value,
}: {
  children: ReactNode;
  /** Sunucuda, root layout'ta çekilir (bkz. `fetchSiteData`). */
  value: PublicSiteData;
}) {
  return (
    <SiteDataContext.Provider value={value}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
