import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

/** Başlık, canonical, Open Graph ve Twitter etiketlerini tek yerden üretir. */
export function pageMetadata({
  title,
  description,
  path,
  image = "/opengraph-image",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: siteConfig.url + path,
      types: { "application/rss+xml": `${siteConfig.url}/feed.xml` },
    },
    openGraph: {
      title,
      description,
      url: path,
      siteName: siteConfig.name,
      locale: "tr_TR",
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
