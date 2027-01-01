import type { NextRequest } from "next/server";
import { siteConfig } from "@/config/site";
import { fetchBlogData } from "@/lib/data";
import { ogImage } from "@/lib/og";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");
  const { blogs } = await fetchBlogData();
  const post = blogs.find((blog) => blog.slug === slug);
  return ogImage(post?.title || "Blog", post?.excerpt || siteConfig.name);
}
