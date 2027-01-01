"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLanguage } from "@/context/language-context";
import { cn, sanitizeUrl } from "@/lib/utils";

/** Tek görsel + önceki/sonraki, küçük resim ızgarası ve tam ekran görünüm. */
export function ImageGallery({
  images,
  title,
}: {
  images: (string | null)[];
  title: string;
}) {
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [thumbs, setThumbs] = useState(false);
  const [open, setOpen] = useState(false);

  const urls = images.flatMap((url) => sanitizeUrl(url) ?? []);
  const count = urls.length;
  const step = (delta: number) =>
    setIndex((current) => (current + delta + count) % count);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (event.key === "Escape") setOpen(false);
      else if (move) setIndex((current) => (current + move + count) % count);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, count]);

  if (count === 0) return null;

  const arrowClass =
    "absolute top-1/2 -translate-y-1/2 p-3 transition-opacity duration-150 hover:opacity-60";

  return (
    <div className="mt-8">
      {thumbs ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {urls.map((url, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${title} ${i + 1}`}
              className={cn(
                "relative aspect-[3/2] w-full overflow-hidden bg-muted",
                i === index && "outline outline-2 outline-foreground",
              )}
            >
              <Image
                src={url}
                alt=""
                fill
                sizes="(max-width: 1024px) 50vw, 240px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={title}
          className="relative block aspect-[3/2] w-full overflow-hidden bg-muted"
        >
          <Image
            src={urls[index]}
            alt={`${title} - ${index + 1}`}
            fill
            sizes="(max-width: 720px) 100vw, 688px"
            priority
            className="object-cover"
          />
          {count > 1 && (
            <span className="absolute bottom-3 right-3 text-[11px] tracking-[0.08em] text-white mix-blend-difference">
              {index + 1} / {count}
            </span>
          )}
        </button>
      )}

      {count > 1 && (
        <div className="mt-2 flex items-center justify-between gap-4 text-sm text-muted-foreground [&_button]:min-h-8 [&_button]:transition-colors [&_button:hover]:text-foreground">
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => step(-1)}>
              {t("nav.prev")}
            </button>
            <span className="text-muted-foreground/50">/</span>
            <button type="button" onClick={() => step(1)}>
              {t("nav.next")}
            </button>
          </div>
          <button type="button" onClick={() => setThumbs((value) => !value)}>
            {t(thumbs ? "nav.hideThumbnails" : "nav.showThumbnails")}
          </button>
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 flex select-none flex-col bg-background"
          >
            <div className="flex h-14 items-center justify-between border-b border-border px-5 text-sm text-muted-foreground">
              <span>{count > 1 && `${index + 1} / ${count}`}</span>
              <button
                type="button"
                autoFocus
                onClick={() => setOpen(false)}
                aria-label={t("nav.close")}
                className="flex min-h-11 min-w-11 items-center justify-end transition-colors duration-150 hover:text-foreground"
              >
                <X className="size-5" strokeWidth={1.5} />
              </button>
            </div>

            <div
              className="relative flex-1"
              onClick={(event) => {
                // Görsele ve oklara tıklamak kapatmasın
                if (event.target !== event.currentTarget)
                  event.stopPropagation();
              }}
            >
              <Image
                src={urls[index]}
                alt={`${title} - ${index + 1}`}
                fill
                sizes="100vw"
                priority
                className="object-contain"
              />
              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={t("nav.prev")}
                    className={cn(arrowClass, "left-4")}
                  >
                    <ChevronLeft className="size-6" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={t("nav.next")}
                    className={cn(arrowClass, "right-4")}
                  >
                    <ChevronRight className="size-6" strokeWidth={1.5} />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
