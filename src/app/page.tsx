import { JsonLd, personJsonLd, websiteJsonLd } from "@/components/json-ld";
import { userConfig } from "@/config/user";
import { fetchSiteData } from "@/lib/data";
import { sanitizeUrl } from "@/lib/utils";

// Görünen her şey SiteChrome'daki üst bloktur; bu sayfa yalnızca SEO verisi ekler.
export default async function Home() {
  const { aboutMe, socialLinks } = await fetchSiteData();
  const name = aboutMe?.name || userConfig.name;

  return (
    <>
      <JsonLd
        data={[
          websiteJsonLd(),
          personJsonLd({
            name,
            jobTitle: aboutMe?.role || userConfig.role,
            sameAs: socialLinks.flatMap((link) => sanitizeUrl(link.url) ?? []),
          }),
        ]}
      />
      <h1 className="sr-only">{name}</h1>
    </>
  );
}
