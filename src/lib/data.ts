import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import { parseDate } from "@/lib/date";

// Server-side Supabase client (for Server Components)
const createServerClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase credentials not configured");
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
  });
};

export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  link: string | null;
  github: string | null;
  image: string | null;
  tags: string[];
  order_index: number;
  title_tr?: string;
  title_de?: string;
  title_es?: string;
  description_tr?: string;
  description_de?: string;
  description_es?: string;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  image_url: string;
  order_index: number;
}

export interface ProjectWithImages extends Project {
  images: ProjectImage[];
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  date: string;
  image_url: string | null;
  is_published: boolean;
  title_tr?: string;
  title_de?: string;
  title_es?: string;
  excerpt_tr?: string;
  excerpt_de?: string;
  excerpt_es?: string;
  content_tr?: string;
  content_de?: string;
  content_es?: string;
}

export interface BlogImage {
  id: string;
  blog_id: string;
  image_url: string;
  order_index: number;
}

export interface BlogWithImages extends Blog {
  images: BlogImage[];
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  order_index: number;
}

export interface ContactEmail {
  id: string;
  label: string;
  label_tr?: string;
  label_de?: string;
  label_es?: string;
  email: string;
  order_index: number;
}

/** Her sayfadaki üst blok (isim, unvan, sosyal linkler) ve iletişim e-postaları. */
export const fetchSiteData = cache(async () => {
  const supabase = createServerClient();

  const [aboutRes, socialLinksRes, contactEmailsRes] = await Promise.all([
    supabase
      .from("about_me")
      .select("name, role, role_tr, role_de, role_es")
      .limit(1)
      .maybeSingle(),
    supabase
      .from("social_links")
      .select("*")
      .order("order_index", { ascending: true }),
    supabase
      .from("contact_emails")
      .select("*")
      .order("order_index", { ascending: true }),
  ]);

  return {
    aboutMe: aboutRes.data,
    socialLinks: (socialLinksRes.data || []) as SocialLink[],
    contactEmails: (contactEmailsRes.data || []) as ContactEmail[],
  };
});

export type PublicSiteData = Awaited<ReturnType<typeof fetchSiteData>>;

/** Yayındaki yazılar, yeniden eskiye. Taslakları RLS de ayrıca gizler. */
export const fetchBlogData = cache(async () => {
  const supabase = createServerClient();

  const [blogsRes, imagesRes] = await Promise.all([
    supabase.from("blogs").select("*").eq("is_published", true),
    supabase
      .from("blog_images")
      .select("*")
      .order("order_index", { ascending: true }),
  ]);

  const images = (imagesRes.data || []) as BlogImage[];
  const blogs: BlogWithImages[] = ((blogsRes.data || []) as Blog[])
    .map((blog) => ({
      ...blog,
      images: images.filter((img) => img.blog_id === blog.id),
    }))
    .sort((a, b) => parseDate(b.date) - parseDate(a.date));

  return { blogs };
});

/** Çalışmalar, paneldeki sırayla. */
export const fetchWorksData = cache(async () => {
  const supabase = createServerClient();

  const [projectsRes, imagesRes] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .order("order_index", { ascending: true }),
    supabase
      .from("project_images")
      .select("*")
      .order("order_index", { ascending: true }),
  ]);

  const images = (imagesRes.data || []) as ProjectImage[];
  const projects: ProjectWithImages[] = (
    (projectsRes.data || []) as Project[]
  ).map((project) => ({
    ...project,
    images: images.filter((img) => img.project_id === project.id),
  }));

  return { projects };
});

/** Sunucuda alan çevirisi: `key_lang` yoksa temel (EN) sütuna düşer. */
export function getLocalized(
  obj: unknown,
  field: string,
  lang: string,
): string {
  if (!obj || typeof obj !== "object") return "";
  const record = obj as Record<string, unknown>;
  return String(record[`${field}_${lang}`] || record[field] || "");
}

/**
 * Bakım modu açık = `section_order` içinde `maintenance_mode` satırı var.
 * Karar sunucuda verilir ki içerik ekranda bir an bile görünmesin.
 */
export const fetchMaintenanceMode = cache(async (): Promise<boolean> => {
  const supabase = createServerClient();

  const { data, error } = await supabase
    .from("section_order")
    .select("section_id")
    .eq("section_id", "maintenance_mode")
    .maybeSingle();

  if (error) {
    // Hata olursa siteyi kapatma
    return false;
  }

  return !!data;
});
