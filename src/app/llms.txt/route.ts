import { siteConfig } from "@/config/site";
import { fetchBlogData, fetchWorksData } from "@/lib/data";

export const revalidate = 60;

export async function GET() {
  const { url, name, description } = siteConfig;
  const [{ blogs }, { projects }] = await Promise.all([
    fetchBlogData(),
    fetchWorksData(),
  ]);

  const text = `# ${name}

> ${description}

Personal website in Turkish, English, German and Spanish.

## Pages

- [Home](${url})
- [Work](${url}/works)
- [Blog](${url}/blog)
- [Contact](${url}/contact)
- [Credits](${url}/credits)

## Work

${projects.map((item) => `- [${item.title.trim()}](${url}/works/${item.slug})`).join("\n")}

## Blog

${blogs.map((post) => `- [${post.title.trim()}](${url}/blog/${post.slug})`).join("\n")}
`;

  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
