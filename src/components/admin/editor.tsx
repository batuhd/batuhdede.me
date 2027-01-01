"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { MarkdownRenderer } from "@/components/markdown/markdown-renderer";
import { toIsoDate } from "@/lib/date";
import { cn, isValidEmail, sanitizeUrl, slugify } from "@/lib/utils";
import { api, type Row } from "./api";
import type { Field, Section } from "./sections";

type Lang = "tr" | "en" | "de" | "es";
type Values = Record<string, string | boolean>;

const LANGS: Lang[] = ["tr", "en", "de", "es"];

export const inputClass =
  "w-full border-b border-border bg-transparent py-2 text-[15px] outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-foreground aria-invalid:border-destructive";
export const buttonClass =
  "min-h-10 bg-foreground px-5 text-sm text-background transition-opacity hover:opacity-80 disabled:opacity-40";
export const linkClass =
  "text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30";

/** Veritabanında temel kolon EN'dir; diğer diller `_tr/_de/_es` ekiyle durur. */
const column = (field: Field, lang: Lang) =>
  field.translatable && lang !== "en" ? `${field.key}_${lang}` : field.key;

const columns = (field: Field) =>
  field.translatable ? LANGS.map((lang) => column(field, lang)) : [field.key];

function toValues(section: Section, row: Row | null): Values {
  const values: Values = {};
  for (const field of section.fields) {
    for (const key of columns(field)) {
      const raw = row?.[key];
      if (field.type === "checkbox") values[key] = !!raw;
      else if (field.type === "tags")
        values[key] = Array.isArray(raw) ? raw.join(", ") : "";
      else if (field.type === "date")
        values[key] = toIsoDate(
          row ? String(raw ?? "") : new Date().toDateString(),
        );
      else values[key] = String(raw ?? "");
    }
  }
  return values;
}

function toPayload(section: Section, values: Values): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  for (const field of section.fields) {
    for (const key of columns(field)) {
      const value = values[key];
      if (typeof value === "boolean") payload[key] = value;
      else if (field.type === "tags")
        payload[key] = value
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean);
      else payload[key] = value.trim() || null;
    }
    // EN kolonları NOT NULL olabilir: EN boşsa TR metni kullanılır.
    if (field.translatable) payload[field.key] ??= payload[`${field.key}_tr`];
  }
  if ("slug" in payload) payload.slug ??= slugify(String(payload.title));
  return payload;
}

function validate(section: Section, values: Values): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of section.fields) {
    const value = String(values[column(field, "tr")]).trim();
    if (field.required && !value)
      errors[field.key] = field.translatable
        ? "Türkçesi zorunlu"
        : "Zorunlu alan";
    else if (value && field.validate === "url" && !sanitizeUrl(value))
      errors[field.key] = "https:// ile başlayan geçerli bir adres gir";
    else if (value && field.validate === "email" && !isValidEmail(value))
      errors[field.key] = "Geçerli bir e-posta gir";
  }
  return errors;
}

interface EditorProps {
  section: Section;
  /** null = yeni kayıt */
  row: Row | null;
  nextOrder: number;
  onDirty: (dirty: boolean) => void;
  onSaved: () => void;
}

export function Editor({
  section,
  row,
  nextOrder,
  onDirty,
  onSaved,
}: EditorProps) {
  const [id, setId] = useState(row?.id ?? null);
  const [values, setValues] = useState(() => toValues(section, row));
  // null = henüz yüklenmedi; bu durumda kayıtta görsellere dokunulmaz.
  const [images, setImages] = useState<string | null>(row ? null : "");
  const [lang, setLang] = useState<Lang>("tr");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!section.images || !row) return;
    void api<string[]>("getImages", {
      table: section.images,
      parentId: row.id,
    }).then(({ data, error }) => {
      if (error) toast.error(`Görseller yüklenemedi: ${error}`);
      else setImages((data ?? []).join("\n"));
    });
  }, [section, row]);

  const set = (key: string, value: string | boolean) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    onDirty(true);
  };

  const imageUrls = (images ?? "")
    .split("\n")
    .map((url) => url.trim())
    .filter(Boolean);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(section, values);
    if (imageUrls.some((url) => !sanitizeUrl(url)))
      found.images = "Her satırda https:// ile başlayan tek bir adres olmalı";
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setLang("tr");
      toast.error("Kaydedilmedi: işaretli alanları düzelt");
      return;
    }

    setSaving(true);
    const payload = toPayload(section, values);
    const saved = id
      ? await api<Row>("update", { table: section.table, id, payload })
      : await api<Row>("create", {
          table: section.table,
          payload: section.single
            ? payload
            : { ...payload, order_index: nextOrder },
        });
    let error = saved.error;
    if (saved.data) {
      // Görsel kaydı başarısız olursa ikinci deneme yeni kayıt açmasın.
      setId(saved.data.id);
      if (section.images && images !== null) {
        ({ error } = await api("setImages", {
          table: section.images,
          parentId: saved.data.id,
          urls: imageUrls,
        }));
      }
    }
    setSaving(false);

    if (error) {
      toast.error(`Kaydedilemedi: ${error}`);
      return;
    }
    toast.success("Kaydedildi");
    onDirty(false);
    onSaved();
  };

  const control = (field: Field) => {
    const key = column(field, lang);
    const value = String(values[key]);
    const props = {
      id: field.key,
      value,
      placeholder: field.placeholder,
      "aria-invalid": !!errors[field.key],
      "aria-describedby": errors[field.key] ? `${field.key}-error` : undefined,
      className: inputClass,
      onChange: (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
      ) => set(key, e.target.value),
    };
    switch (field.type) {
      case "select":
        return (
          <select {...props}>
            <option value="">Seç</option>
            {/* Listede olmayan eski değer kaybolmasın */}
            {[...new Set([...(field.options ?? []), value])]
              .filter(Boolean)
              .map((option) => (
                <option key={option}>{option}</option>
              ))}
          </select>
        );
      case "textarea":
        return <textarea {...props} rows={4} />;
      case "markdown":
        return preview ? (
          <div className="border-b border-border py-2">
            <MarkdownRenderer content={value} />
          </div>
        ) : (
          <textarea
            {...props}
            rows={18}
            className={cn(inputClass, "font-mono text-sm leading-relaxed")}
          />
        );
      default:
        return (
          <input {...props} type={field.type === "date" ? "date" : "text"} />
        );
    }
  };

  return (
    <form onSubmit={save} noValidate className="space-y-8">
      {section.fields.some((field) => field.translatable) && (
        <div role="group" aria-label="Dil" className="flex gap-5 text-sm">
          {LANGS.map((code) => {
            const missing = section.fields.some(
              (field) =>
                field.translatable &&
                !String(values[column(field, code)]).trim(),
            );
            return (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                title={missing ? "Eksik çeviri var" : undefined}
                onClick={() => setLang(code)}
                className={cn(
                  "min-h-8",
                  linkClass,
                  lang === code &&
                    "text-foreground underline underline-offset-8",
                )}
              >
                {code.toUpperCase()}
                {missing && <span aria-label="eksik çeviri"> ·</span>}
              </button>
            );
          })}
        </div>
      )}

      {section.fields.map((field) =>
        field.type === "checkbox" ? (
          <label
            key={field.key}
            className="flex w-fit items-center gap-3 text-[15px]"
          >
            <input
              type="checkbox"
              checked={!!values[field.key]}
              onChange={(e) => set(field.key, e.target.checked)}
              className="size-4 accent-foreground"
            />
            {field.label}
          </label>
        ) : (
          <div key={field.key}>
            <div className="flex justify-between text-sm text-muted-foreground">
              <label htmlFor={field.key}>
                {field.label}
                {field.translatable && ` (${lang.toUpperCase()})`}
              </label>
              {field.type === "markdown" && (
                <button
                  type="button"
                  onClick={() => setPreview((v) => !v)}
                  className={linkClass}
                >
                  {preview ? "Yaz" : "Önizle"}
                </button>
              )}
            </div>
            {control(field)}
            {errors[field.key] && (
              <p
                id={`${field.key}-error`}
                className="mt-1 text-sm text-destructive"
              >
                {errors[field.key]}
              </p>
            )}
          </div>
        ),
      )}

      {section.images && (
        <div>
          <label htmlFor="images" className="text-sm text-muted-foreground">
            Diğer görseller (her satıra bir adres, sıra korunur)
          </label>
          <textarea
            id="images"
            rows={4}
            value={images ?? ""}
            disabled={images === null}
            placeholder={images === null ? "Yükleniyor" : "https://"}
            aria-invalid={!!errors.images}
            onChange={(e) => {
              setImages(e.target.value);
              onDirty(true);
            }}
            className={inputClass}
          />
          {errors.images && (
            <p className="mt-1 text-sm text-destructive">{errors.images}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {imageUrls
              .filter((url) => sanitizeUrl(url))
              .map((url, index) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={index}
                  src={url}
                  alt=""
                  className="h-14 w-20 bg-muted object-cover"
                />
              ))}
          </div>
        </div>
      )}

      <button type="submit" disabled={saving} className={buttonClass}>
        {saving ? "Kaydediliyor" : "Kaydet"}
      </button>
    </form>
  );
}
