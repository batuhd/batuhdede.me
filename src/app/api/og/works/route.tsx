import type { NextRequest } from "next/server";
import { siteConfig } from "@/config/site";
import { fetchWorksData } from "@/lib/data";
import { ogImage } from "@/lib/og";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");
  const { projects } = await fetchWorksData();
  const project = projects.find((item) => item.slug === slug);
  return ogImage(
    project?.title || "Work",
    project?.description || siteConfig.name,
  );
}
