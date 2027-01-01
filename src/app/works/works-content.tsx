"use client";

import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/context/language-context";
import { sanitizeUrl } from "@/lib/utils";
import type { ProjectWithImages } from "@/lib/data";

export function WorksContent({ projects }: { projects: ProjectWithImages[] }) {
  const { t, getLocalized } = useLanguage();

  return (
    <div className="px-4">
      <h1 className="sr-only">{t("nav.works")}</h1>
      {projects.length === 0 && (
        <p className="text-muted-foreground">{t("works.empty")}</p>
      )}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6">
        {projects.map((project) => {
          const title = getLocalized(project, "title");
          const image = sanitizeUrl(project.image);
          return (
            <li key={project.id}>
              <Link
                href={`/works/${project.slug}`}
                className="block transition-opacity duration-150 hover:opacity-60"
              >
                <div className="relative aspect-[3/2] bg-muted">
                  {image && (
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="(max-width: 720px) 50vw, 360px"
                      className="object-cover"
                    />
                  )}
                </div>
                <h2 className="mt-2 text-sm">{title}</h2>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
