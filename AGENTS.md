# AI Agent Talimatları

Bu depoda çalışan agent'lar için kurallar. Kod yazmadan önce ilgili bölümü oku. Kurulum, sayfalar ve tablolar için [README.md](./README.md).

## Çalışma kuralları

- Önce mevcut kodu oku, sonra değiştir. Yeni dosya açmak yerine var olanı düzenle.
- İstenmedikçe dosya silme, geniş çaplı yeniden yazma yapma, kütüphane ekleme ya da kaldırma.
- `next.config.ts`, `middleware.ts` ve `tsconfig.json` için önce sor.
- Açık onay olmadan commit ya da push yapma. `main`'e push doğrudan canlıya çıkar.
- Bitirmeden önce `npm run lint`, `npm run build` ve `npm test` çalıştır; değişikliği tarayıcıda da gör.
- Yerel `npm run dev` **canlı veritabanına** bağlıdır. Test için gerçek kayıtları değiştirme ya da silme.

## Kod

- TypeScript `strict`; `any` yok. `@/` alias'ını kullan. Biçim: Prettier varsayılanları (`npx prettier@3 --write <dosya>`).
- Yorumlar Türkçe ve kısa: kodun göstermediği "neden"i yaz.
- Tekrarlama, var olanı kullan:

| İhtiyaç | Kullan |
| --- | --- |
| Sınıf birleştirme | `cn()` → `lib/utils` |
| Kullanıcıdan gelen adres | `sanitizeUrl()` → `lib/utils` (render'dan önce her zaman) |
| Tarih | `parseDate()` · `toIsoDate()` · `formatDate()` → `lib/date` |
| Sayfa meta etiketleri | `pageMetadata()` → `lib/metadata` |
| Schema.org verisi | `components/json-ld` |
| Paylaşım görseli | `ogImage()` → `lib/og` |
| Markdown | `MarkdownRenderer`; stiller `globals.css` içindeki `.prose` |
| Görsel galerisi | `ImageGallery` |

## Tasarım

Site olabildiğince sade tutulur. Yeni blok, rozet, alt başlık ya da süs ekleme.

- Her sayfanın üst bloğu aynıdır (`site-header.tsx`): isim ve dil, logo, unvan, menü ve sosyal linkler. Satırlar aynı iki kenara hizalanır. Ana sayfada yalnızca bu blok vardır.
- İçerik sütunu 45rem. Sayfa içerikleri kenardan `px-4` ile hizalanır.
- Tek tema (açık), siyah-beyaz. Renkler `globals.css` token'larından gelir, vurgu rengi yoktur.
- Admin aynı görsel dili kullanır.

## Diller

- Arayüz metinleri `src/config/locales/{tr,en,de,es}.ts` içindedir; yeni anahtarı **dört dosyaya da** ekle. Bileşende `t("anahtar")`.
- İçerik çevirileri veritabanı sütunlarındadır. Temel sütun EN (`title`), diğerleri `title_tr` / `_de` / `_es`.
- Bileşende `getLocalized(kayıt, "title")` (`useLanguage`), sunucuda `getLocalized(kayıt, "title", "en")` (`lib/data`). İkisi de çeviri boşsa EN'e düşer.

## Admin paneli

Liste ve form `src/components/admin/sections.ts` içindeki `SECTIONS` dizisinden üretilir.

```
Tarayıcı → POST /api/admin → getUser() → zod (işlem + tablo izin listesi) → PostgREST → RLS → revalidatePath
```

- Panel veritabanına tarayıcıdan bağlanmaz: oturum çerezi `httpOnly`. Service-role anahtarı kullanma.
- `/api/admin` içindeki `setAll`, yenilenen token'ı çereze yazar. Kaldırma; uzun yazılarda kayıt 401 alır.
- **EN boşsa TR değeri temel sütuna yazılır** (`editor.tsx`). Kaldırma; temel sütunlar `NOT NULL` olabilir.
- Yeni Postgres hata kodu gerekiyorsa `api.ts` → `describeError()`.

**Yeni bölüm:** tabloyu `supabase_schema.sql`'e ve canlı veritabanına ekle (`order_index`, çeviri sütunları, RLS) → `api/admin/route.ts` içindeki `table` listesine ekle → `SECTIONS`'a kayıt ekle → ekle, düzenle, sırala, sil akışını dene.

| `Field` | Açıklama |
| --- | --- |
| `type` | `text` (varsayılan) · `textarea` · `markdown` · `date` · `tags` · `checkbox` · `select` |
| `translatable` | Dört dil sütununa yazar. Sütunlar veritabanında yoksa işaretleme |
| `required` | Çevrilebilir alanda TR değeri zorunludur |
| `validate` | `"url"` ya da `"email"`; boş değer geçerlidir |

| `Section` | Açıklama |
| --- | --- |
| `single` | Tek satırlı tablo: liste yerine form |
| `byDate` | Tarihe göre sıralı, elle sıralama yok |
| `images` | Kayıt başına çoklu görsel tablosu |

## Güvenlik

- RLS politikalarını, çerez bayraklarını, giriş deneme sınırını ve CSP'yi zayıflatma. Yeni dış servis CSP'ye elle eklenir.
- `is_published` hem sorguda hem RLS'te uygulanır; istemci filtresi güvenlik sayılmaz.
- Veritabanı yapısındaki her değişiklik aynı anda `supabase_schema.sql`'e de yazılır. Gerçek kullanıcı UUID'si depoya girmez.

## Tuzaklar

- `blogs.date` bir **metin** sütunudur. Panel `YYYY-AA-GG` yazar, eski kayıtlar farklı olabilir. `new Date(blog.date)` yazma: okunamayan tek bir tarih bir keresinde tüm build'i düşürdü.
- `middleware.ts` geliştirme modunda çalışmaz (Next 16.3, [vercel/next.js#93328](https://github.com/vercel/next.js/issues/93328)). Admin korumasını production derlemesiyle dene; dosyayı `proxy.ts` olarak adlandırma.
- `.prose` kuralları katmansız CSS'tir ve Tailwind sınıflarını ezer. Markdown stilini `globals.css`'te değiştir.
- "Could not find the 'X' column": sütun canlı veritabanında yok ya da PostgREST önbelleği eski (`NOTIFY pgrst, 'reload schema';`).
