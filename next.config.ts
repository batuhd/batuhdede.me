import type { NextConfig } from "next";

// 'unsafe-eval' is only required by Next.js dev tooling (HMR), never in
// production builds, so it is stripped from the production CSP.
const scriptSrc =
  process.env.NODE_ENV === "production"
    ? "'self' 'unsafe-inline' https://va.vercel-scripts.com https://challenges.cloudflare.com"
    : "'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://challenges.cloudflare.com";

const nextConfig: NextConfig = {
  // Framework sürümünü dışarıya sızdırma
  poweredByHeader: false,
  // Vercel Image Optimization kotası harcanmasın
  images: {
    unoptimized: true,
  },
  // Kaldırılan sayfaların eski bağlantıları kırılmasın
  async redirects() {
    return ["/about", "/certifications/:path*"].map((source) => ({
      source,
      destination: "/",
      permanent: false,
    }));
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          // Prevent MIME-type sniffing
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Prevent clickjacking (iframe embedding)
          { key: "X-Frame-Options", value: "DENY" },
          // Legacy XSS protection for older browsers
          { key: "X-XSS-Protection", value: "1; mode=block" },
          // Control referrer information
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Restrict browser features
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          // Force HTTPS (1 year)
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          // Content Security Policy
          //
          // 'unsafe-inline' zorunlu: Next.js her sayfaya inline RSC script'i yazar
          // ve sayfalar statik üretildiği için istek başına nonce verilemez
          // (denendi: middleware'de üretilen nonce prerender HTML'e ulaşmıyor).
          // XSS'e karşı asıl koruma sanitizeUrl ve rehype-sanitize'dır.
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              `script-src ${scriptSrc}`,
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https: blob:",
              "font-src 'self' data:",
              "connect-src 'self' https://formspree.io https://va.vercel-scripts.com https://challenges.cloudflare.com",
              "frame-src 'self' https://challenges.cloudflare.com",
              "frame-ancestors 'none'",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self' https://formspree.io",
              // Tüm alt kaynaklar HTTPS'e zorlanır
              "upgrade-insecure-requests",
            ].join("; "),
          },
        ],
      },
      // Cache images
      {
        source: "/media/(.*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
    ];
  },
};

export default nextConfig;
