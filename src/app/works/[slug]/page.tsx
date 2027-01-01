import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  JsonLd,
  breadcrumbJsonLd,
  softwareApplicationJsonLd,
} from "@/components/json-ld";
import { ProjectDetail } from "@/components/works/project-detail";
import { fetchWorksData, getLocalized } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

async function findProject({ params }: Props) {
  const { slug } = await params;
  const { projects } = await fetchWorksData();
  return projects.find((project) => project.slug === slug);
}

export async function generateStaticParams() {
  const { projects } = await fetchWorksData();
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const project = await findProject(props);
  if (!project) return {};

  return pageMetadata({
    title: getLocalized(project, "title", "en"),
    description: getLocalized(project, "description", "en"),
    path: `/works/${project.slug}`,
    image: `/api/og/works?slug=${encodeURIComponent(project.slug)}`,
  });
}

export default async function ProjectDetailPage(props: Props) {
  const project = await findProject(props);
  if (!project) notFound();

  const title = getLocalized(project, "title", "en");
  const path = `/works/${project.slug}`;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Work", path: "/works" },
            { name: title, path },
          ]),
          softwareApplicationJsonLd({
            name: title,
            description: getLocalized(project, "description", "en"),
            url: project.link || path,
            image: project.image,
          }),
        ]}
      />
      <ProjectDetail project={project} />
    </>
  );
}
