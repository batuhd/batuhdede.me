"use client";

import Link from "next/link";
import { useLanguage } from "@/context/language-context";
import { formatDate } from "@/lib/date";
import type { BlogWithImages } from "@/lib/data";

export function BlogContent({ blogs }: { blogs: BlogWithImages[] }) {
  const { t, locale, getLocalized } = useLanguage();

  return (
    <div className="px-4">
      <h1 className="sr-only">{t("nav.articles")}</h1>
      {blogs.length === 0 && (
        <p className="text-muted-foreground">{t("blog.empty")}</p>
      )}
      <ul>
        {blogs.map((post) => (
          <li key={post.id}>
            <Link
              href={`/blog/${post.slug}`}
              className="flex flex-col gap-x-8 py-3 transition-opacity duration-150 hover:opacity-60 sm:flex-row sm:items-baseline sm:justify-between"
            >
              <h2 className="text-[17px] font-light leading-snug">
                {getLocalized(post, "title")}
              </h2>
              <span className="shrink-0 text-sm text-muted-foreground">
                {formatDate(post.date, locale)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
