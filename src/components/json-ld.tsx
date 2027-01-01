import { siteConfig } from "@/config/site";
import { sanitizeUrl } from "@/lib/utils";

/** Schema.org alanları için: yerel yolları tam adrese çevirir. */
const absolute = (url: string | null | undefined) => {
  const safe = sanitizeUrl(url);
  return safe ? new URL(safe, siteConfig.url).href : undefined;
};

const author = {
  "@type": "Person",
  name: siteConfig.name,
  url: siteConfig.url,
};

export function JsonLd({ data }: { data: object[] | object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function personJsonLd(person: {
  name: string;
  jobTitle: string;
  sameAs: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    ...person,
    url: siteConfig.url,
    image: absolute("/media/yuvarlaklogobeyaz.png"),
    description: siteConfig.description,
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
  };
}

export function articleJsonLd(post: {
  title: string;
  description: string;
  path: string;
  image: string | null;
  datePublished?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url: absolute(post.path),
    mainEntityOfPage: absolute(post.path),
    image: absolute(post.image),
    datePublished: post.datePublished,
    author,
    publisher: author,
  };
}

export function softwareApplicationJsonLd(app: {
  name: string;
  description: string;
  url: string;
  image: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    description: app.description,
    url: absolute(app.url),
    image: absolute(app.image),
    author,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
  };
}

/** Ana sayfa ilk adım olarak kendiliğinden eklenir. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map(
      ({ name, path }, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: absolute(path),
      }),
    ),
  };
}
