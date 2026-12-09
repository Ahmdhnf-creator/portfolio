import Link from "next/link";

import { SocialLinks } from "@/components/SocialLinks";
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
            {dictionary.footer.name}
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
          <SocialLinks
            label={dictionary.footer.socialLabel}
            labels={{
              email: dictionary.footer.email,
              whatsapp: dictionary.footer.whatsapp,
              instagram: dictionary.footer.instagram,
              github: dictionary.footer.github,
              linkedin: dictionary.footer.linkedin,
            }}
          />
        </div>

        <p className="border-t border-zinc-200 pt-5 text-xs text-muted">
          {dictionary.footer.copyright}
        </p>
      </div>
    </footer>
  );
}
