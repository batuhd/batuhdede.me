import { JsonLd, breadcrumbJsonLd } from "@/components/json-ld";
import { fetchWorksData } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";
import { WorksContent } from "./works-content";

export const metadata = pageMetadata({
  title: "Work",
  description: "A collection of my projects and works",
  path: "/works",
});

export default async function WorksPage() {
  const { projects } = await fetchWorksData();

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Work", path: "/works" }])} />
      <WorksContent projects={projects} />
    </>
  );
}
