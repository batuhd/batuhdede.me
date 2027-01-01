import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostDetail } from "@/components/blog/post-detail";
import { JsonLd, articleJsonLd, breadcrumbJsonLd } from "@/components/json-ld";
import { fetchBlogData, getLocalized } from "@/lib/data";
import { toIsoDate } from "@/lib/date";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

async function findPost({ params }: Props) {
  const { slug } = await params;
  const { blogs } = await fetchBlogData();
  return blogs.find((blog) => blog.slug === slug);
}

export async function generateStaticParams() {
  const { blogs } = await fetchBlogData();
  return blogs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const post = await findPost(props);
  if (!post) return {};

  return pageMetadata({
    title: getLocalized(post, "title", "en"),
    description: getLocalized(post, "excerpt", "en"),
    path: `/blog/${post.slug}`,
    image: `/api/og/blog?slug=${encodeURIComponent(post.slug)}`,
  });
}

export default async function BlogPostPage(props: Props) {
  const post = await findPost(props);
  if (!post) notFound();

  const title = getLocalized(post, "title", "en");
  const path = `/blog/${post.slug}`;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Blog", path: "/blog" },
            { name: title, path },
          ]),
          articleJsonLd({
            title,
            description: getLocalized(post, "excerpt", "en"),
            path,
            image: post.image_url,
            datePublished: toIsoDate(post.date) || undefined,
          }),
        ]}
      />
      <PostDetail post={post} />
    </>
  );
}
