"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { LanguageSwitch } from "@/components/LanguageSwitch";
import { buttonClasses } from "@/components/ui";
import { type Locale, defaultLocale } from "@/i18n/config";
import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";
import { CV_HREF, hasCvFile } from "@/lib/cv";

// Navbar Floating Capsule (PRD §4.1): sticky + mobile + CV + language
// switch. Komponen self-contained seperti LanguageSwitch — cukup `locale`;
// semua teks dari pesan i18n id/en (§8), nol teks hardcoded. Satu komponen
// siap dipakai; menu PERSIS §4.1: Home / About / Works / Contact /
// Download CV + pengalih bahasa id/en — tidak ada menu tambahan, tidak ada
// brand (PRD tidak meminta).
//
// CV Download: task 008 (CV final) konten `[...]` pending pemilik; **tidak
// ada aset CV palsu**. Href `[...]` = placeholder konvensi repo (PRD §14
// "File CV final" belum final); atribut `download` mekanisme unduhan sudah
// siap — begitu pemilik memberi file, cukup arahkan CV_HREF ke
// `/assets/cv/...` (folder `public/`) / URL final & set `download` nama
// bila perlu. Kriteria "Download CV berfungsi" = wiring siap; file menunggu.

const messages: Record<Locale, typeof en> = { en, id };

type NavbarProps = {
  locale: Locale;
};

export function Navbar({ locale }: NavbarProps) {
  const pathname = usePathname();
  const dictionary = messages[locale] ?? messages[defaultLocale];
  const panelId = useId();
  // Panel mobile: simpan pathname saat panel dibuka; `open` diturunkan.
  // Navigasi membuat `open=false` otomatis tanpa effect.
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const open = openPathname === pathname;
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Prefix locale aktif (routing [lang], task 025): /en/about → /id/about.
  const prefix = `/${locale}`;

  const links = [
    { key: "home", label: dictionary.nav.home, href: prefix },
    { key: "about", label: dictionary.nav.about, href: `${prefix}/about` },
    { key: "works", label: dictionary.nav.works, href: `${prefix}/works` },
    {
      key: "contact",
      label: dictionary.nav.contact,
      href: `${prefix}/contact`,
    },
  ] as const;

  // Aktif bila pathname sama / di bawah route (mis. /en/works/…); Home
  // hanya exact match agar semua halaman di bawahnya tidak ikut aktif.
  function isActive(href: string): boolean {
    const cleaned = pathname.replace(/\/$/, "") || "/";
    if (href === prefix) return cleaned === prefix;
    return cleaned === href || cleaned.startsWith(`${href}/`);
  }

  // Escape → tutup + kembalikan fokus ke tombol pemicu (a11y keyboard;
  // pola focus-return seperti ConfirmDialog). Navigasi tutup panel via
  // `open` diturunkan dari `openPathname === pathname`.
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

  // Kelas tautan bersama + tombol tutup panel; fokus keyboard terlihat
  // (§9.3); teks id/en dari dictionary.
  const linkClasses =
    "rounded-full px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none";
  const inactiveClasses = "text-muted hover:text-ink";
  const activeClasses = "bg-zinc-100 text-ink";

  function renderLinks(onNavigate: () => void, className = "") {
    return links.map((link) => {
      const active = isActive(link.href);
      return (
        <li key={link.key}>
          <Link
            href={link.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`${linkClasses} ${active ? activeClasses : inactiveClasses} ${className}`}
          >
            {link.label}
          </Link>
        </li>
      );
    });
  }

  const cvButton = (onNavigate: () => void, className = "") =>
    hasCvFile() ? (
      <a
        href={CV_HREF}
        download
        onClick={onNavigate}
        className={buttonClasses("primary", "sm", className)}
      >
        {dictionary.nav.downloadCv}
      </a>
    ) : null; // placeholder `[...]` = tidak ada link rusak (task 096).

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
      <div className="page-container">
        <nav
          aria-label={dictionary.nav.menu}
          className="rounded-2xl border border-zinc-200 bg-white/80 p-2 shadow-lg shadow-black/5 backdrop-blur md:rounded-full"
        >
          <div className="flex items-center justify-between gap-3">
            {/* Desktop (≥md): tautan inline + CV + bahasa; mobile tersembunyi. */}
            <ul className="hidden list-none items-center gap-1 md:flex">
              {renderLinks(noop)}
            </ul>
            <div className="hidden items-center gap-2 md:flex">
              {cvButton(noop)}
              <LanguageSwitch locale={locale} />
            </div>

            {/* Mobile (<md): hamburger; panel di bawah; CV + bahasa + link
                pindah ke panel. */}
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

          {/* Panel mobile (dropdown di dalam capsule): tautan + Download CV
              + pengalih bahasa; Escape tutup. Selalu `md:hidden`. */}
          {open ? (
            <div id={panelId} className="md:hidden">
              <div className="mt-2 flex flex-col gap-2 border-t border-zinc-200 px-2 pt-3 pb-2">
                <ul className="flex list-none flex-col gap-1">
                  {renderLinks(close, "block")}
                </ul>
                <div className="flex flex-col gap-3 pt-2">
                  {cvButton(close, "w-full")}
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
