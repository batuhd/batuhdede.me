import { siteConfig } from "@/config/site";
import { fetchBlogData, getLocalized } from "@/lib/data";
import { parseDate } from "@/lib/date";

const escapeXml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const rfc822 = (date: string | undefined) =>
  new Date(parseDate(date) || Date.now()).toUTCString();

/** Yayındaki yazılardan RSS yanıtı üretir. */
export async function feedResponse(lang: "tr" | "en"): Promise<Response> {
  const { blogs } = await fetchBlogData();

  const items = blogs.map((post) => {
    const link = escapeXml(`${siteConfig.url}/blog/${post.slug}`);
    const content = getLocalized(post, "content", lang);
    return `
    <item>
      <title>${escapeXml(getLocalized(post, "title", lang))}</title>
      <link>${link}</link>
      <guid isPermaLink="false">${link}</guid>
      <description>${escapeXml(getLocalized(post, "excerpt", lang) || content)}</description>
      <content:encoded><![CDATA[${content.replace(/]]>/g, "]]]]><![CDATA[>")}]]></content:encoded>
      <pubDate>${rfc822(post.date)}</pubDate>
    </item>`;
  });

  const feedPath = lang === "tr" ? "feed.xml" : "feed-en.xml";
  const label = lang === "tr" ? "Türkçe" : "English";
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(siteConfig.name)} — Blog (${label})</title>
    <link>${siteConfig.url}/blog</link>
    <description>${escapeXml(siteConfig.description)}</description>
    <language>${lang}</language>
    <lastBuildDate>${rfc822(blogs[0]?.date)}</lastBuildDate>
    <atom:link href="${siteConfig.url}/${feedPath}" rel="self" type="application/rss+xml"/>${items.join("")}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
