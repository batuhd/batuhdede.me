"use client";

import { isValidElement, useState, type ComponentProps } from "react";
import Image from "next/image";
import { Check, Copy, ExternalLink } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import rehypeSanitize from "rehype-sanitize";
import remarkBreaks from "remark-breaks";
import remarkEmoji from "remark-emoji";
import remarkGfm from "remark-gfm";
import { useLanguage } from "@/context/language-context";
import { cn, sanitizeUrl } from "@/lib/utils";

/** ``` ile çevrili bloklar. Dil yazılmamışsa düz metin olarak gösterilir. */
function CodeBlock({ children }: ComponentProps<"pre">) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const code = isValidElement<ComponentProps<"code">>(children)
    ? children.props
    : {};
  const language = /language-(\S+)/.exec(code.className ?? "")?.[1] ?? "text";
  const value = String(code.children ?? "").replace(/\n$/, "");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div className="code-block-wrapper">
      <div className="code-block-header">
        <span className="code-block-language">{language}</span>
        <button
          type="button"
          onClick={copy}
          className={cn("code-block-copy", copied && "copied")}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          <span>{t(copied ? "common.copied" : "common.copy")}</span>
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={vscDarkPlus}
        customStyle={{
          margin: 0,
          padding: "1rem",
          background: "transparent",
          fontSize: "0.875rem",
          lineHeight: "1.6",
        }}
        showLineNumbers
        lineNumberStyle={{
          minWidth: "2.5rem",
          paddingRight: "1rem",
          color: "#6c7086",
          textAlign: "right",
        }}
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
}

function MarkdownLink({ href, children }: ComponentProps<"a">) {
  const safeHref = sanitizeUrl(href);
  if (!safeHref) return children;
  if (!safeHref.startsWith("http")) return <a href={safeHref}>{children}</a>;

  return (
    <a
      href={safeHref}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1"
    >
      {children}
      <ExternalLink className="h-3 w-3" />
    </a>
  );
}

function MarkdownImage({ src, alt }: ComponentProps<"img">) {
  const safeSrc = sanitizeUrl(typeof src === "string" ? src : null);
  if (!safeSrc) return null;

  return (
    <figure>
      <Image
        src={safeSrc}
        alt={alt ?? ""}
        width={0}
        height={0}
        sizes="100vw"
        loading="lazy"
      />
      {alt && <figcaption>{alt}</figcaption>}
    </figure>
  );
}

/** Stiller `globals.css` içindeki `.prose` kurallarından gelir. */
export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="prose">
      <ReactMarkdown
        rehypePlugins={[rehypeSanitize]}
        remarkPlugins={[remarkGfm, remarkBreaks, remarkEmoji]}
        components={{
          pre: CodeBlock,
          a: MarkdownLink,
          img: MarkdownImage,
          // Geniş tablo sayfayı değil kendi kutusunu kaydırsın
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
