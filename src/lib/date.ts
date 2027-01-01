const TR_MONTHS: Record<string, string> = {
  Oca: "Jan",
  Şub: "Feb",
  Mar: "Mar",
  Nis: "Apr",
  May: "May",
  Haz: "Jun",
  Tem: "Jul",
  Ağu: "Aug",
  Eyl: "Sep",
  Eki: "Oct",
  Kas: "Nov",
  Ara: "Dec",
};

/**
 * `blogs.date` metin sütunudur: yeni kayıtlar "2026-11-22", eskiler
 * "Sep 26, 2026" veya "22 Kas 2026" biçimindedir. Epoch ms döner, okunamazsa 0.
 */
export function parseDate(value: string | null | undefined): number {
  const text = value?.trim();
  if (!text) return 0;
  // Saatsiz ISO tarih UTC sayılır; diğer biçimler gibi yerel güne sabitle.
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(text)
    ? `${text}T00:00`
    : text.replace(/\p{L}+/gu, (word) => TR_MONTHS[word.slice(0, 3)] ?? word);
  return new Date(normalized).getTime() || 0;
}

/** `<input type="date">` biçimi (YYYY-MM-DD); okunamayan değer için "". */
export function toIsoDate(value: string | null | undefined): string {
  const ms = parseDate(value);
  if (!ms) return "";
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Ziyaretçinin dilinde gösterim; okunamayan değer olduğu gibi kalır. */
export function formatDate(
  value: string | null | undefined,
  locale: string,
): string {
  const ms = parseDate(value);
  if (!ms) return value ?? "";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(ms);
}
