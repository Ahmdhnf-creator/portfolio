"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";

import { CtaButton } from "@/components/CtaButton";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { type Locale, defaultLocale } from "@/i18n/config";
import { hoverLift } from "@/lib/motion";
import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

// Hover lift untuk nav link; wrap Link agar Next.js routing tetap bekerja.

// Navbar redesign (Task 2): sticky plain bar dengan tautan anchor ke
// section halaman utama (satu halaman panjang) + Get In Touch +
// pengalih bahasa id/en. Download CV dihapus per desain (file CV
// masih pending pemilik; tidak ada tautan rusak).
const messages: Record<Locale, typeof en> = { en, id };

type NavbarProps = {
  locale: Locale;
};

export function Navbar({ locale }: NavbarProps) {
  const pathname = usePathname();
  const dictionary = messages[locale] ?? messages[defaultLocale];
  const panelId = useId();
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const open = openPathname === pathname;
  const toggleRef = useRef<HTMLButtonElement>(null);

  const prefix = `/${locale}`;

  const links = [
    { key: "home", label: dictionary.nav.home, href: prefix },
    { key: "about", label: dictionary.nav.about, href: `${prefix}#about` },
    { key: "works", label: dictionary.nav.works, href: `${prefix}#works` },
    {
      key: "contact",
      label: dictionary.nav.contact,
      href: `${prefix}#contact`,
    },
  ] as const;

  // aria-current hanya untuk Home (exact) dan Works (route /works…);
  // tautan hash tidak pernah aktif dengan sendirinya.
  function isActive(key: string): boolean {
    const cleaned = pathname.replace(/\/$/, "") || "/";
    if (key === "home") return cleaned === prefix;
    if (key === "works")
      return (
        cleaned === `${prefix}/works` || cleaned.startsWith(`${prefix}/works/`)
      );
    return false;
  }

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpenPathname(null);
      toggleRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const linkClasses =
    "rounded-full text-sm leading-none font-normal transition-colors focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none md:text-base";
  const inactiveClasses = "text-muted hover:text-ink";
  const activeClasses = "text-ink";

  function renderLinks(onNavigate: () => void, className = "") {
    return links.map((link) => {
      const active = isActive(link.key);
      return (
        <li key={link.key}>
          <motion.span
            whileHover={hoverLift.whileHover}
            className="inline-block"
          >
            <Link
              href={link.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`${linkClasses} ${active ? activeClasses : inactiveClasses} ${className}`}
            >
              {link.label}
            </Link>
          </motion.span>
        </li>
      );
    });
  }

  const noop = () => {};
  const close = () => setOpenPathname(null);

  return (
    <header className="sticky top-4 z-40">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:outline-none"
      >
        {dictionary.nav.skipToContent}
      </a>
      <div className="mx-auto w-full px-5 md:px-[10.25vw]">
        <nav
          aria-label={dictionary.nav.menu}
          className="p-2 md:px-0 md:pt-[1.575vw] md:pb-0"
        >
          <div className="flex items-center justify-between gap-3">
            <ul className="hidden list-none items-center md:mr-[1.28vw] md:flex md:flex-1 md:justify-between">
              {renderLinks(noop)}
              <li>
                <motion.span
                  whileHover={hoverLift.whileHover}
                  className="inline-block"
                >
                  <Link
                    href={`${prefix}#contact`}
                    className={`${linkClasses} ${inactiveClasses}`}
                  >
                    {dictionary.nav.getInTouch}
                  </Link>
                </motion.span>
              </li>
            </ul>
            <div className="hidden items-center md:flex">
              <LanguageSwitch locale={locale} variant="plain" />
            </div>

            <button
              ref={toggleRef}
              type="button"
              aria-label={dictionary.nav.menu}
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenPathname(open ? null : pathname)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none md:hidden"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                {open ? (
                  <path d="M18 6 6 18M6 6l12 12" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>

          {open ? (
            <div id={panelId} className="md:hidden">
              <div className="mt-2 flex flex-col gap-grid border-t border-zinc-200 px-2 pt-3 pb-2">
                <ul className="flex list-none flex-col gap-grid">
                  {renderLinks(close, "block")}
                </ul>
                <div className="flex flex-col gap-grid pt-2">
                  <CtaButton
                    href={`${prefix}#contact`}
                    onClick={close}
                    className="w-full"
                  >
                    {dictionary.nav.getInTouch}
                  </CtaButton>
                  <div className="flex justify-center">
                    <LanguageSwitch locale={locale} />
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
