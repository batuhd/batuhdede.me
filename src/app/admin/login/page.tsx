"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { buttonClass, inputClass } from "@/components/admin/editor";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export default function AdminLoginPage() {
  const router = useRouter();
  const [captchaToken, setCaptchaToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  const renderTurnstile = useCallback(() => {
    if (
      !window.turnstile ||
      !containerRef.current ||
      !SITE_KEY ||
      widgetIdRef.current
    )
      return;
    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: SITE_KEY,
      callback: setCaptchaToken,
      "expired-callback": () => setCaptchaToken(""),
      "error-callback": () => setCaptchaToken(""),
      theme: "light",
    });
  }, []);

  useEffect(() => {
    // Script önceki ziyarette yüklendiyse onLoad tekrar çalışmaz.
    renderTurnstile();
    return () => {
      if (widgetIdRef.current) window.turnstile?.remove(widgetIdRef.current);
      widgetIdRef.current = null;
    };
  }, [renderTurnstile]);

  useEffect(() => {
    // Çerez httpOnly: oturum durumu yalnızca sunucudan öğrenilebilir.
    void fetch("/api/admin")
      .then((res) => {
        if (res.ok) router.replace("/admin");
      })
      .catch(() => null);
  }, [router]);

  const login = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (SITE_KEY && !captchaToken) {
      setError("Önce robot olmadığını doğrula.");
      return;
    }
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
          captchaToken,
        }),
      });
      if (res.ok) {
        router.replace("/admin");
        return;
      }
      const body = await res.json();
      setError(body.error || "Giriş yapılamadı.");
    } catch {
      setError("Sunucuya ulaşılamadı.");
    }
    // Turnstile token'ı tek kullanımlıktır.
    if (widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current);
    setCaptchaToken("");
    setLoading(false);
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-xs flex-col justify-center px-4">
      {SITE_KEY && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onLoad={renderTurnstile}
        />
      )}
      <h1 className="sr-only">Admin girişi</h1>
      <form onSubmit={login} className="space-y-6">
        <div>
          <label htmlFor="email" className="text-sm text-muted-foreground">
            E-posta
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="username"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="password" className="text-sm text-muted-foreground">
            Şifre
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className={inputClass}
          />
        </div>
        {SITE_KEY && <div ref={containerRef} />}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? "Giriş yapılıyor" : "Giriş yap"}
        </button>
      </form>
    </main>
  );
}
