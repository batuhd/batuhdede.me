"use client";

import { ImageGallery } from "@/components/image-gallery";
import { useLanguage } from "@/context/language-context";
import { sanitizeUrl } from "@/lib/utils";
import type { ProjectWithImages } from "@/lib/data";

export function ProjectDetail({ project }: { project: ProjectWithImages }) {
  const { t, getLocalized } = useLanguage();
  const title = getLocalized(project, "title");
  const links = [
    { href: sanitizeUrl(project.link), label: t("works.liveDemo") },
    { href: sanitizeUrl(project.github), label: t("works.source") },
  ];

  return (
    <article className="px-4">
      <h1 className="text-3xl font-light leading-tight tracking-tight">
        {title}
      </h1>
      {project.tags?.length > 0 && (
        <p className="mt-3 text-sm text-muted-foreground">
          {project.tags.join(", ")}
        </p>
      )}

      <ImageGallery
        images={[project.image, ...project.images.map((img) => img.image_url)]}
        title={title}
      />

      <p className="mt-8 whitespace-pre-wrap leading-relaxed">
        {getLocalized(project, "description")}
      </p>

      <p className="mt-6 flex gap-6">
        {links.map(
          ({ href, label }) =>
            href && (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 transition-opacity duration-150 hover:opacity-60"
              >
                {label}
              </a>
            ),
        )}
      </p>
    </article>
  );
}
