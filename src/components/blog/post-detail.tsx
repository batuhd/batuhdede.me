"use client";

import { ImageGallery } from "@/components/image-gallery";
import { MarkdownRenderer } from "@/components/markdown/markdown-renderer";
import { useLanguage } from "@/context/language-context";
import { formatDate } from "@/lib/date";
import type { BlogWithImages } from "@/lib/data";

export function PostDetail({ post }: { post: BlogWithImages }) {
  const { locale, getLocalized } = useLanguage();
  const title = getLocalized(post, "title");

  return (
    <article className="px-4">
      <h1 className="text-3xl font-light leading-tight tracking-tight">
        {title}
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        {formatDate(post.date, locale)}
      </p>

      <ImageGallery
        images={[post.image_url, ...post.images.map((img) => img.image_url)]}
        title={title}
      />

      <div className="mt-8 leading-relaxed">
        <MarkdownRenderer content={getLocalized(post, "content")} />
      </div>
    </article>
  );
}
