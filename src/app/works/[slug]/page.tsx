import { notFound } from "next/navigation";
import { fetchWorksData, getLocalized } from "@/lib/data";
import { Metadata } from "next";
import { ProjectDetail } from "@/components/works/project-detail";
import { siteConfig } from "@/config/site";
import { JsonLd, softwareApplicationJsonLd, breadcrumbJsonLd } from "@/components/json-ld";
import { sanitizeUrl } from "@/lib/utils";

export const revalidate = 60;

export async function generateStaticParams() {
  const { projects } = await fetchWorksData();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await fetchWorksData();
  const selectedProject = projects.find((p) => p.slug === slug);

  if (!selectedProject) {
    return { title: "Works" };
  }

  const title = getLocalized(selectedProject, "title", "en");
  const description = getLocalized(selectedProject, "description", "en");
  const ogImage = `/api/og/works?slug=${encodeURIComponent(selectedProject.slug)}`;
  const canonical = `${siteConfig.url}/works/${selectedProject.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: `/works/${selectedProject.slug}`,
      siteName: siteConfig.name,
      locale: "tr_TR",
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { projects, entityMap, relatedBlogs, projectCategories } = await fetchWorksData();
  const selectedProject = projects.find((p) => p.slug === slug);
  if (!selectedProject) notFound();

  const category = selectedProject.category_id
    ? projectCategories.find((c) => c.id === selectedProject.category_id)
    : null;

  const safeLink = sanitizeUrl(selectedProject.link);
  const safeImage = sanitizeUrl(selectedProject.image);
  const softwareSchema = softwareApplicationJsonLd({
    name: getLocalized(selectedProject, "title", "en"),
    description: getLocalized(selectedProject, "description", "en"),
    url: safeLink
      ? safeLink.startsWith("/")
        ? `${siteConfig.url}${safeLink}`
        : safeLink
      : `${siteConfig.url}/works/${selectedProject.slug}`,
    author: siteConfig.name,
    image: safeImage
      ? safeImage.startsWith("/")
        ? `${siteConfig.url}${safeImage}`
        : safeImage
      : undefined,
  });

  const breadcrumbSchema = breadcrumbJsonLd([
    { name: "Ana Sayfa", url: siteConfig.url },
    { name: "Works", url: `${siteConfig.url}/works` },
    {
      name: getLocalized(selectedProject, "title", "en"),
      url: `${siteConfig.url}/works/${selectedProject.slug}`,
    },
  ]);

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={softwareSchema} />
      <ProjectDetail
        project={selectedProject}
        entityMap={entityMap}
        relatedBlogs={relatedBlogs}
        categoryName={category ? getLocalized(category, "name", "en") : ""}
        projects={projects}
      />
    </>
  );
}