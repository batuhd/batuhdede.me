"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Toaster } from "sonner";
import { linkClass } from "@/components/admin/editor";
import { SectionView } from "@/components/admin/section-view";
import { SECTIONS } from "@/components/admin/sections";
import { cn } from "@/lib/utils";

export default function AdminPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(SECTIONS[0].id);
  const dirty = useRef(false);

  // Yalnızca UX: gerçek yetki kontrolü middleware, /api/admin ve RLS'tedir.
  useEffect(() => {
    void fetch("/api/admin")
      .then((res) => res.ok)
      .catch(() => false)
      .then((ok) => {
        if (!ok) {
          router.replace("/admin/login");
          return;
        }
        // Yenilemede aynı bölümde kal.
        const hash = window.location.hash.slice(1);
        if (SECTIONS.some((section) => section.id === hash)) setActive(hash);
        setReady(true);
      });
  }, [router]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const onDirty = useCallback((value: boolean) => {
    dirty.current = value;
  }, []);

  const canLeave = useCallback(() => {
    if (dirty.current && !confirm("Kaydedilmemiş değişiklikler silinsin mi?"))
      return false;
    dirty.current = false;
    return true;
  }, []);

  const open = (id: string) => {
    if (id === active || !canLeave()) return;
    window.history.replaceState(null, "", `#${id}`);
    setActive(id);
  };

  const signOut = async () => {
    if (!canLeave()) return;
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.replace("/admin/login");
  };

  if (!ready) return null;

  const section = SECTIONS.find((item) => item.id === active) ?? SECTIONS[0];

  return (
    <div className="mx-auto max-w-[45rem] px-4 pb-24 pt-10">
      <header className="mb-12 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-4 text-[15px]">
        <nav aria-label="Admin" className="flex flex-wrap gap-x-5 gap-y-2">
          {SECTIONS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-current={id === active ? "page" : undefined}
              onClick={() => open(id)}
              className={cn(linkClass, id === active && "text-foreground")}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="flex gap-5">
          <Link href="/" target="_blank" className={linkClass}>
            Siteyi aç
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className={linkClass}
          >
            Çıkış
          </button>
        </div>
      </header>
      <main>
        <h1 className="sr-only">{section.label}</h1>
        <SectionView
          key={section.id}
          section={section}
          onDirty={onDirty}
          canLeave={canLeave}
        />
      </main>
      <Toaster theme="light" position="bottom-right" />
    </div>
  );
}
