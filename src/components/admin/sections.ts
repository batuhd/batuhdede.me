export interface Field {
  key: string;
  label: string;
  type?:
    "text" | "textarea" | "markdown" | "date" | "tags" | "checkbox" | "select";
  /** TR/EN/DE/ES sekmelerine bağlanır: EN `key`, diğerleri `key_tr/_de/_es`. */
  translatable?: boolean;
  /** Çevrilebilir alanda TR değeri zorunludur. */
  required?: boolean;
  validate?: "url" | "email";
  options?: string[];
  placeholder?: string;
}

export interface Section {
  id: string;
  label: string;
  table: string;
  /** Listede görünen alan. */
  title: string;
  fields: Field[];
  /** Tek satırlı tablo: liste yerine doğrudan form açılır. */
  single?: boolean;
  /** Tarihe göre sıralanır; elle sıralama kapanır. */
  byDate?: boolean;
  /** Satır başına çoklu görsel tablosu. */
  images?: "project_images" | "blog_images";
}

/** Panelin tek kaynağı: yeni bölüm = yeni kayıt + API'deki tablo izin listesi. */
export const SECTIONS: Section[] = [
  {
    id: "works",
    label: "Çalışmalar",
    table: "projects",
    title: "title",
    images: "project_images",
    fields: [
      { key: "title", label: "Başlık", required: true, translatable: true },
      {
        key: "description",
        label: "Açıklama",
        type: "textarea",
        translatable: true,
      },
      {
        key: "image",
        label: "Kapak görseli",
        validate: "url",
        placeholder: "https://",
      },
      {
        key: "link",
        label: "Canlı link",
        validate: "url",
        placeholder: "https://",
      },
      {
        key: "github",
        label: "GitHub",
        validate: "url",
        placeholder: "https://github.com/",
      },
      {
        key: "tags",
        label: "Etiketler",
        type: "tags",
        placeholder: "React, Tailwind",
      },
      {
        key: "slug",
        label: "Slug",
        placeholder: "Boş bırakılırsa başlıktan üretilir",
      },
    ],
  },
  {
    id: "blog",
    label: "Blog",
    table: "blogs",
    title: "title",
    byDate: true,
    images: "blog_images",
    fields: [
      { key: "title", label: "Başlık", required: true, translatable: true },
      { key: "content", label: "İçerik", type: "markdown", translatable: true },
      {
        key: "excerpt",
        label: "Özet (arama sonuçları ve RSS)",
        type: "textarea",
        translatable: true,
      },
      { key: "date", label: "Tarih", type: "date", required: true },
      {
        key: "image_url",
        label: "Kapak görseli",
        validate: "url",
        placeholder: "https://",
      },
      {
        key: "slug",
        label: "Slug",
        placeholder: "Boş bırakılırsa başlıktan üretilir",
      },
      { key: "is_published", label: "Yayında", type: "checkbox" },
    ],
  },
  {
    id: "contact",
    label: "İletişim",
    table: "contact_emails",
    title: "email",
    fields: [
      { key: "label", label: "Etiket", required: true, translatable: true },
      { key: "email", label: "E-posta", required: true, validate: "email" },
    ],
  },
  {
    id: "social",
    label: "Sosyal",
    table: "social_links",
    title: "platform",
    fields: [
      {
        key: "platform",
        label: "Platform",
        type: "select",
        required: true,
        options: [
          "LinkedIn",
          "GitHub",
          "Instagram",
          "X",
          "YouTube",
          "Dribbble",
          "Other",
        ],
      },
      {
        key: "url",
        label: "URL",
        required: true,
        validate: "url",
        placeholder: "https://",
      },
    ],
  },
  {
    id: "site",
    label: "Site",
    table: "about_me",
    title: "name",
    single: true,
    fields: [
      { key: "name", label: "İsim", required: true },
      { key: "role", label: "Unvan", required: true, translatable: true },
    ],
  },
];
