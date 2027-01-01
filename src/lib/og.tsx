import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const logo = readFileSync(
  join(process.cwd(), "public", "media", "logosiyah.png"),
).toString("base64");

/** Paylaşım görseli: sitedeki gibi beyaz zemin, çubuk logo, altında başlık. */
export function ogImage(title: string, subtitle: string) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#ffffff",
        color: "#0a0a0a",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`data:image/png;base64,${logo}`}
        alt=""
        width={542}
        height={70}
      />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "block",
            lineClamp: 3,
            fontSize: 60,
            lineHeight: 1.2,
            letterSpacing: -2,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "block",
            lineClamp: 2,
            marginTop: 24,
            fontSize: 28,
            lineHeight: 1.4,
            color: "#666666",
          }}
        >
          {subtitle}
        </div>
      </div>
    </div>,
    {
      ...OG_SIZE,
      // Üretimi pahalı: CDN bir saat saklasın
      headers: {
        "Cache-Control":
          "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
