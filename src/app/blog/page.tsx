import { JsonLd, breadcrumbJsonLd } from "@/components/json-ld";
import { fetchBlogData } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";
import { BlogContent } from "./blog-content";

export const metadata = pageMetadata({
  title: "Blog",
  description: "Thoughts, tutorials, and insights on software development",
  path: "/blog",
});

export default async function BlogPage() {
  const { blogs } = await fetchBlogData();

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Blog", path: "/blog" }])} />
      <BlogContent blogs={blogs} />
    </>
  );
}
