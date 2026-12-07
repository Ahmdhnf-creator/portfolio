import Link from "next/link";

import { type Locale, defaultLocale } from "@/i18n/config";
import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

// Footer Creative (PRD §5.5 + §13 + §9.1, task 029). Komponen
// self-contained ala Navbar/LanguageSwitch — cukup `locale`; semua teks
// id/en (§8); tidak ada teks hardcoded; **menu tidak ditambah** (hanya
// Home/About/Works/Contact per §5.5); sosial hanya kanal task 007.
//
// Konten pending PRD §14 + task 006/007 (TEMPLATE `[...]`, jangan
// mengarang): tagline `[...]`; copyright `© [...] Hanif Abqari. [...]`;
// nilai sosial `[...]`. Tagline final = task 006/PRD §14; kontak/sosial
// final = task 007; copyright placeholder task 006.
const messages: Record<Locale, typeof en> = { en, id };

type FooterProps = {
  locale: Locale;
};

// Placeholder konvensi repo. Nilai `[...]`, kosong, atau `null` =
// kanal tersembunyi (task 007: kanal kosong tidak ditampilkan; tidak ada
// tautan rusak). Pemilik mengisi nilai final + menghapus placeholder.
const PLACEHOLDER = "[...]";

// Hanya kanal PRD §14 + task 007. Nilai `[...]` = belum ada aset.
const SOCIAL_VALUES: Record<SocialKey, string> = {
  email: PLACEHOLDER, // mis. hanif@example.com | kosong -> sembunyikan
  whatsapp: PLACEHOLDER, // mis. +62 812-3456-7890 | kosong
  instagram: PLACEHOLDER, // mis. https://instagram.com/user | kosong
  github: PLACEHOLDER, // mis. https://github.com/user | kosong
  linkedin: PLACEHOLDER, // mis. https://linkedin.com/in/user | kosong
};

type SocialKey = "email" | "whatsapp" | "instagram" | "github" | "linkedin";

function isPlaceholder(value: string): boolean {
  const trimmed = value.trim();
  return trimmed === "" || trimmed === PLACEHOLDER;
}

function whatsappHref(value: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  // Nomor lokal/internasional → tautan wa.me dengan digit saja.
  const digits = value.replace(/\D/g, "");
  return `https://wa.me/${digits}`;
}

// Ikon inline minimal (dekoratif; `aria-label` pada <a>). Stroke/current
// color; tidak ada aset eksternal baru. aria-hidden pada SVG.
function Icon({ name }: { name: SocialKey }) {
  const common = {
    "aria-hidden": true,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-5 w-5",
  };
  switch (name) {
    case "email":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3.5 7 8.5 6 8.5-6" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg {...common}>
          <path d="M21 12a9 9 0 0 1-13 8l-4 1 1-4a9 9 0 1 1 16-5Z" />
          <path d="M9.5 9.5c.2 1.5 1 3 2.5 4.5s3 2.3 4.5 2.5" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "github":
      return (
        <svg {...common}>
          <path d="M9 19c-4 1.3-4-2-5.5-2.5m11 5v-3.2a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-5.9a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.3 1.2a11.4 11.4 0 0 0-6 0C6.2 4.4 5.2 4.7 5.2 4.7a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 3.8 11c0 4.6 2.8 5.6 5.5 5.9a3 3 0 0 0-.8 2.3V22" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M8 11v6m0-9v.01M12 17v-6m4 6v-3.5a2.5 2.5 0 0 0-5 0V17" />
        </svg>
      );
  }
}

export function Footer({ locale }: FooterProps) {
  const dictionary = messages[locale] ?? messages[defaultLocale];
  const prefix = `/${locale}`;

  // Sama dengan Navbar §4.1. (Conflict label id task 006 vs task 025
  // dicatat task 028; reuse `nav.*` ter-commit.)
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

  // Bangun daftar sosial aktif: nilai kosong / `[...]` disembunyikan.
  const socials = (Object.keys(SOCIAL_VALUES) as SocialKey[])
    .filter((key) => !isPlaceholder(SOCIAL_VALUES[key]))
    .map((key) => {
      const value = SOCIAL_VALUES[key].trim();
      const label = dictionary.footer[key]; // i18n aria-label
      let href: string;
      switch (key) {
        case "email":
          href = `mailto:${value}`;
          break;
        case "whatsapp":
          href = whatsappHref(value);
          break;
        default:
          href = value;
      }
      return { key, label, href };
    });

  return (
    <footer className="mt-16 border-t border-zinc-200 bg-surface pt-12 pb-8">
      <div className="page-container flex flex-col gap-10">
        {/* Tipografi besar + tagline + aksen warna + elemen grafis. */}
        <div className="flex flex-col gap-5">
          <div aria-hidden="true" className="flex items-center gap-3">
            {/* aksen warna terarah (§9.1); warna hanya red-600 sanctioned */}
            <span className="h-1.5 w-24 rounded-full bg-red-600" />
            {/* elemen grafis inline */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 text-ink"
            >
              <path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.5 3.5M14.9 14.9l3.5 3.5M18.4 5.6l-3.5 3.5M9.1 14.9l-3.5 3.5" />
            </svg>
          </div>
          <p className="text-display font-semibold tracking-tight text-ink">
            HANIF ABQARI
          </p>
          <p className="max-w-xl text-lead text-muted">
            {dictionary.footer.tagline}
          </p>
        </div>

        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          {/* Navigasi utama (tidak menambah tautan/menu). */}
          <nav
            aria-label={dictionary.footer.navLabel}
            className="flex flex-col gap-1"
          >
            <ul className="flex list-none flex-col gap-2">
              {links.map((link) => (
                <li key={link.key}>
                  <Link
                    href={link.href}
                    className="rounded-sm text-sm font-medium text-ink transition-colors hover:text-muted focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Ikon sosial (task 007): render hanya kanal terisi; kanal
              kosong / `[...]` disembunyikan; tidak ada tautan rusak. */}
          {socials.length > 0 ? (
            <nav
              aria-label={dictionary.footer.socialLabel}
              className="flex flex-col gap-3"
            >
              <ul className="flex list-none items-center gap-3">
                {socials.map((social) => (
                  <li key={social.key}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-ink transition-colors hover:border-ink hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
                    >
                      <Icon name={social.key} />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>

        <p className="border-t border-zinc-200 pt-5 text-xs text-muted">
          {dictionary.footer.copyright}
        </p>
      </div>
    </footer>
  );
}
