import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Yalnızca http(s), mailto ve `/` ile başlayan yerel adreslere izin verir;
 * `javascript:`, `data:` ve `//host` dahil geri kalan her şey için null döner.
 */
export function sanitizeUrl(url: string | undefined | null): string | null {
  const trimmed = url?.trim();
  if (!trimmed) return null;
  if (/^\/(?!\/)/.test(trimmed) || /^mailto:/i.test(trimmed)) return trimmed;
  return /^https?:\/\//i.test(trimmed) && URL.canParse(trimmed)
    ? trimmed
    : null;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** "Merhaba Dünya!" -> "merhaba-dunya" */
export function slugify(value: string): string {
  const normalized = value
    .toLowerCase()
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ı/g, "i")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized || "untitled";
}
