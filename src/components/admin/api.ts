export type Row = Record<string, unknown> & { id: string };

export type Result<T> =
  { data: T; error: null } | { data: null; error: string };

/** Postgres/PostgREST hata kodunu sebebi açık bir Türkçe mesaja çevirir. */
function describeError(code: string, message: string): string {
  switch (code) {
    case "401":
    case "PGRST301":
      return "Oturumun sona ermiş. Yeni sekmede giriş yapıp tekrar dene, yazdıkların burada duruyor";
    case "42501":
    case "PGRST116": // Satır dönmedi: kayıt silinmiş ya da RLS engelledi
      return "Kayıt bulunamadı ya da bu işlem için yetkin yok";
    case "23505":
      return "Bu slug başka bir kayıtta kullanılıyor";
    case "23514":
      return "Bir alan izin verilen biçimde ya da uzunlukta değil";
    case "P0001": // enforce_resource_limits()
      return "Kayıt limitine ulaşıldı";
    default:
      return message;
  }
}

/** `/api/admin`'e istek atar. İşlemler: bkz. `src/app/api/admin/route.ts`. */
export async function api<T = null>(
  op: string,
  args: Record<string, unknown> = {},
): Promise<Result<T>> {
  try {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ op, ...args }),
    });
    const body = await res.json();
    if (res.ok) return { data: body.data as T, error: null };
    return {
      data: null,
      error: describeError(
        String(body.error?.code),
        body.error?.message ?? `HTTP ${res.status}`,
      ),
    };
  } catch {
    return { data: null, error: "Sunucuya ulaşılamadı, bağlantını kontrol et" };
  }
}
