# batuhdede.me

Çalışmalar, blog ve iletişimden oluşan sade, dört dilli (TR / EN / DE / ES) kişisel site. İçeriğin tamamı `/admin` panelinden yönetilir; içerik değişikliği için kod ya da deploy gerekmez.

[Canlı site](https://batuhdede.me) · [Hata bildir](https://github.com/batuhd/batuhdede.me/issues) · [Geliştirici kuralları](./AGENTS.md)

**Next.js 16** (App Router) · **React 19** · **TypeScript** · **Tailwind CSS 4** · **Supabase** · **Vercel**

## Kurulum

Gerekenler: Node.js 22.18 veya üstü ve bir [Supabase](https://supabase.com) projesi.

```bash
git clone https://github.com/batuhd/batuhdede.me.git
cd batuhdede.me
npm install
cp .env.example .env.local   # değerleri doldur
npm run dev                  # http://localhost:3000
```

| Değişken | Zorunlu | Açıklama |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Evet | Proje adresi |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Evet | Yalnızca **anon / publishable** anahtar. Service-role anahtarı projede hiç kullanılmaz |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Supabase'de CAPTCHA açıksa | Giriş sayfasındaki robot doğrulaması |

### Veritabanı ve ilk kullanıcı

1. Supabase → **Authentication → Users** altında bir kullanıcı oluştur ve UUID'sini kopyala.
2. **Authentication → Sign In / Providers** altında yeni üye kaydını kapat.
3. `supabase_schema.sql` içindeki `YOUR-USER-UUID-HERE` değerlerini bu UUID ile değiştir. Gerçek UUID'yi depoya commit etme.
4. Dosyanın tamamını **SQL Editor**'de çalıştır.

### Komutlar

| Komut | Ne yapar |
| --- | --- |
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` · `npm run start` | Production derlemesi ve sunucusu |
| `npm run lint` | ESLint |
| `npm test` | Tarih, adres ve slug yardımcılarının testleri |

## Yapı

```text
supabase_schema.sql        Veri modeli, RLS politikaları, kısıtlar
middleware.ts              /admin koruması
next.config.ts             Güvenlik başlıkları, eski adres yönlendirmeleri
src/
├── app/                   Sayfalar, RSS, sitemap, llms.txt, paylaşım görselleri
│   ├── admin/             Panel ve giriş
│   └── api/               admin (CRUD) · auth (giriş/çıkış) · og (paylaşım görseli)
├── components/
│   ├── site-header.tsx    Public arayüzün tamamı
│   ├── image-gallery.tsx  Çalışma ve yazı görselleri
│   └── admin/             sections.ts (tek kaynak) · liste · form
├── config/                Site bilgileri ve arayüz çevirileri
├── context/               Dil ve site verisi
└── lib/                   Veri katmanı, tarih, SEO, RSS
```

| Sayfa | İçerik |
| --- | --- |
| `/` | İsim, dil, logo, unvan, menü, sosyal linkler |
| `/works` · `/works/[slug]` | Çalışmalar ve detayları |
| `/blog` · `/blog/[slug]` | Yazılar |
| `/contact` | E-postalar ve form ([Formspree](https://formspree.io)) |
| `/credits` | Kullanılan teknolojiler |
| `/feed.xml` · `/feed-en.xml` | Türkçe ve İngilizce RSS |

### Veri

| Tablo | İçerik |
| --- | --- |
| `projects` · `project_images` | Çalışmalar ve görselleri |
| `blogs` · `blog_images` | Yazılar (Markdown) ve görselleri. `is_published = false` olanları RLS ziyaretçiden gizler |
| `social_links` · `contact_emails` | Sosyal linkler ve e-postalar |
| `about_me` | İsim ve unvan |
| `section_order` | `maintenance_mode` satırı varsa bakım modu açıktır |

Çevrilebilir alanların temel sütunu İngilizcedir (`title`); diğer diller `title_tr`, `title_de`, `title_es` sütunlarında durur.

> Şemadaki diğer tablolar (deneyim, eğitim, sertifika, kategori…) eski tasarımdan kalmadır, hiçbir kod okumaz.

## Admin paneli

Çalışmalar, Blog, İletişim, Sosyal ve Site (isim, unvan, bakım modu) bölümlerinden oluşur. Her bölüm `src/components/admin/sections.ts` içindeki bir kayıttan üretilir; yeni bölüm ekleme adımları [AGENTS.md](./AGENTS.md) içindedir. Kaydedilen değişiklik sitede hemen görünür.

## Güvenlik

- **RLS:** Her tabloda açık. Herkes okuyabilir, yalnızca tanımlı kullanıcı yazabilir.
- **Oturum:** Çerez `httpOnly`; tarayıcıdaki JavaScript token'ı okuyamaz. Panel veritabanına yalnızca `/api/admin` üzerinden ulaşır, orada oturum `getUser()` ile, işlem ve tablo adı izin listesiyle doğrulanır.
- **Giriş:** Turnstile ile IP başına 5, e-posta başına 10 deneme sınırı (15 dakikada). Aşılırsa 30 dakika kilit.
- **İçerik:** Bağlantılar `sanitizeUrl()`, Markdown `rehype-sanitize` ile temizlenir. Veritabanı da adres biçimini ayrıca denetler.
- **Başlıklar:** CSP, HSTS, `X-Frame-Options: DENY` ve diğerleri `next.config.ts` içindedir.

Giriş sınırı, IP'yi Vercel'in yazdığı başlıklardan okur. Başka bir sunucuya taşırsan `src/app/api/auth/login/route.ts` içindeki `getClientIP()` fonksiyonunu uyarla.

## Sorun giderme

**Yerelde girişte "Robot doğrulaması geçersiz":** `NEXT_PUBLIC_TURNSTILE_SITE_KEY` eksik ya da Cloudflare'de `localhost` izinli değil.

**Giriş çalışıyor ama kayıt "yetkin yok" diyor:** RLS politikalarındaki UUID senin kullanıcının UUID'si değil.

**`npm run dev` ile `/admin` yönlendirmesi çalışmıyor:** Next.js 16.3'te `middleware.ts` geliştirme modunda çalışmıyor ([vercel/next.js#93328](https://github.com/vercel/next.js/issues/93328)). Korumayı `npm run build && npm run start` ile dene.

**`Could not find the 'X' column ... in the schema cache`:** Sütun veritabanında varsa SQL Editor'de `NOTIFY pgrst, 'reload schema';` çalıştır. Yoksa önce sütunu ekle.

**Supabase'de elle yapılan değişiklik sitede görünmüyor:** Sayfalar en geç 60 saniyede bir yenilenir.

## Lisans

[CC BY-NC 4.0](./LICENSE) © Batuhan Dede. Kaynak göstererek kullanabilir ve değiştirebilirsin; ticari kullanım yasaktır.
