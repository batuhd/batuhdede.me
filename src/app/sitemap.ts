import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { fetchBlogData, fetchWorksData } from "@/lib/data";
import { parseDate } from "@/lib/date";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ blogs }, { projects }] = await Promise.all([
    fetchBlogData(),
    fetchWorksData(),
  ]);

  return [
    ...["", "/works", "/blog", "/contact", "/credits"].map((path) => ({
      url: siteConfig.url + path,
    })),
    ...blogs.map((post) => ({
      url: `${siteConfig.url}/blog/${post.slug}`,
      // Okunamayan tarih build'i düşürmesin: bilinmiyorsa alan hiç yazılmaz
      lastModified: parseDate(post.date)
        ? new Date(parseDate(post.date))
        : undefined,
    })),
    ...projects.map((project) => ({
      url: `${siteConfig.url}/works/${project.slug}`,
    })),
  ];
}
