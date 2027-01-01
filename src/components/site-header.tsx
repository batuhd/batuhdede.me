"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Dribbble,
  Github,
  Instagram,
  Link2,
  Linkedin,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { LanguagePicker } from "@/components/language-picker";
import { useSiteData } from "@/context/site-data-context";
import { useLanguage } from "@/context/language-context";
import { userConfig } from "@/config/user";
import { cn, sanitizeUrl } from "@/lib/utils";

const NAV = [
  { segment: "works", key: "nav.works" },
  { segment: "blog", key: "nav.articles" },
  { segment: "contact", key: "nav.contact" },
];

const ICONS: Record<string, LucideIcon> = {
  X: Twitter,
  LinkedIn: Linkedin,
  GitHub: Github,
  Instagram,
  YouTube: Youtube,
  Dribbble,
};

const linkClass =
  "text-muted-foreground transition-colors duration-150 hover:text-foreground";

/**
 * Sitenin tüm arayüzü tek blokta: her satır logonun sol ve sağ kenarına
 * hizalanır. Ana sayfada blok büyür ve ekranı ortalar.
 */
export function SiteHeader({
  home,
  segment,
}: {
  home: boolean;
  /** Açık sayfanın ilk yol parçası; menüde işaretlenir. */
  segment: string | null;
}) {
  const { t, getLocalized } = useLanguage();
  const { aboutMe, socialLinks } = useSiteData();

  const name = aboutMe?.name || userConfig.name;
  const role = getLocalized(aboutMe, "role", userConfig.role);
  const socials = socialLinks.flatMap((link) => {
    const href = sanitizeUrl(link.url);
    return href ? [{ ...link, href, Icon: ICONS[link.platform] ?? Link2 }] : [];
  });

  return (
    <header
      className={cn(
        "mx-auto flex flex-col px-4",
        home
          ? "min-h-dvh max-w-[34rem] justify-center py-12"
          : "max-w-[45rem] pt-12",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-[13px] uppercase tracking-[0.12em]">{name}</p>
        <LanguagePicker />
      </div>

      <Link href="/" aria-label={name} className={home ? "my-3" : "my-1 w-fit"}>
        <Image
          src="/media/logosiyah.png"
          alt=""
          width={1782}
          height={230}
          priority
          className={
            home
              ? "h-auto w-full motion-safe:animate-[scan_900ms_steps(30)]"
              : "h-6 w-auto"
          }
        />
      </Link>

      <p className="mt-1 text-[13px] text-muted-foreground">{role}</p>

      <div
        className={cn(
          "flex items-center justify-between gap-4",
          home ? "mt-10" : "mt-6",
        )}
      >
        <nav aria-label="Main">
          <ul className="flex gap-5 sm:gap-7">
            {NAV.map((item) => {
              const active = segment === item.segment;
              return (
                <li key={item.segment}>
                  <Link
                    href={`/${item.segment}`}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block text-[17px] font-light leading-10",
                      linkClass,
                      active && "text-foreground",
                    )}
                  >
                    {t(item.key)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <ul className="flex gap-4">
          {socials.map(({ id, href, platform, Icon }) => (
            <li key={id}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={platform}
                className={cn("flex h-10 items-center", linkClass)}
              >
                <Icon strokeWidth={1.5} className="size-[18px]" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
