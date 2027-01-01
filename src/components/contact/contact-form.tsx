"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { z } from "zod";
import { HttpCat } from "@/components/http-cat";
import { userConfig } from "@/config/user";
import { useLanguage } from "@/context/language-context";

const text = (min: number, max: number, field: string) =>
  z
    .string()
    .trim()
    .min(min, `contact.error${field}TooShort`)
    .max(max, `contact.error${field}TooLong`);

const contactSchema = z.object({
  firstName: text(2, 100, "Name"),
  lastName: text(2, 100, "Name"),
  email: z
    .string()
    .trim()
    .email("contact.errorEmailInvalid")
    .max(254, "contact.errorEmailTooLong"),
  subject: text(2, 200, "Subject"),
  message: text(10, 5000, "Message"),
});

type FieldName = keyof z.infer<typeof contactSchema>;

const STATUS_RESET_MS = 4000;

export function ContactForm() {
  const { t } = useLanguage();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [errors, setErrors] = useState<Partial<Record<FieldName, string[]>>>(
    {},
  );

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const result = contactSchema.safeParse(
      Object.fromEntries(new FormData(form)),
    );
    setErrors(result.success ? {} : result.error.flatten().fieldErrors);
    if (!result.success) return;

    setStatus("sending");
    try {
      const { firstName, lastName } = result.data;
      const res = await fetch(userConfig.formspree, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...result.data,
          name: `${firstName} ${lastName}`,
        }),
      });
      if (!res.ok) throw new Error(`Formspree ${res.status}`);
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
    setTimeout(() => setStatus("idle"), STATUS_RESET_MS);
  };

  const field = (
    name: FieldName,
    props: React.ComponentProps<"input"> & { rows?: number } = {},
  ) => {
    const error = errors[name]?.[0];
    const Tag = (props.rows ? "textarea" : "input") as "input";
    return (
      <div className="space-y-2">
        <label htmlFor={name} className="block text-sm">
          {t(`contact.${name}`)}{" "}
          <span className="text-muted-foreground">{t("contact.required")}</span>
        </label>
        <Tag
          id={name}
          name={name}
          required
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
          className="w-full border border-border bg-muted/40 px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/40"
          {...props}
        />
        {error && (
          <p id={`${name}-error`} className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
      </div>
    );
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-x-4 gap-y-6 sm:grid-cols-2">
        {field("firstName", { autoComplete: "given-name" })}
        {field("lastName", { autoComplete: "family-name" })}
      </div>
      {field("email", {
        type: "email",
        autoComplete: "email",
        placeholder: t("contact.emailPlaceholder"),
      })}
      {field("subject")}
      {field("message", { rows: 6 })}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex min-h-12 items-center gap-2 bg-foreground px-8 text-sm text-background transition-opacity duration-150 hover:opacity-80 disabled:opacity-50 [&_svg]:size-4"
        >
          {status === "sending" ? (
            <Loader2 className="animate-spin" />
          ) : status === "sent" ? (
            <CheckCircle2 />
          ) : (
            <Send />
          )}
          {t(
            status === "sending"
              ? "contact.sending"
              : status === "sent"
                ? "contact.sent"
                : "contact.send",
          )}
        </button>
      </div>

      {status === "error" && (
        <div role="alert" className="flex items-center gap-3">
          <HttpCat status={422} className="max-w-[72px]" />
          <p className="text-sm text-destructive">{t("contact.error")}</p>
        </div>
      )}
    </form>
  );
}
