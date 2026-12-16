import Image from "next/image";
import Link from "next/link";

import { TalkMiniForm } from "@/components/TalkMiniForm";
import { type Locale, defaultLocale } from "@/i18n/config";
import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";
import { listSocialChannels, type SocialKey } from "@/lib/social-channels";

// Footer redesign (Task 2): foto dekoratif + dua kolom PAGES (navigasi
// section + sosial) + TalkMiniForm + copyright. Kolom sosial hanya
// tampil bila ada nilai sosial terisi (saat ini semua placeholder ->
// kolom sembunyi, tidak ada tautan rusak).
const messages: Record<Locale, typeof en> = { en, id };

type FooterProps = {
  locale: Locale;
};

const SOCIAL_TEXT_KEYS: SocialKey[] = [
  "instagram",
  "linkedin",
  "threads",
  "github",
];

export function Footer({ locale }: FooterProps) {
  const dictionary = messages[locale] ?? messages[defaultLocale];
  const prefix = `/${locale}`;

  const links = [
    { key: "home", label: dictionary.nav.home, href: prefix },
    { key: "about", label: dictionary.nav.about, href: `${prefix}#about` },
    {
      key: "workflow",
      label: dictionary.footer.workflow,
      href: `${prefix}#workflow`,
    },
    {
      key: "experience",
      label: dictionary.footer.experience,
      href: `${prefix}#experience`,
    },
    {
      key: "contact",
      label: dictionary.nav.contact,
      href: `${prefix}#contact`,
    },
  ] as const;

  const socialLabels = {
    email: dictionary.footer.email,
    whatsapp: dictionary.footer.whatsapp,
    instagram: dictionary.footer.instagram,
    github: dictionary.footer.github,
    linkedin: dictionary.footer.linkedin,
    threads: dictionary.footer.threads,
  };
  const socials = listSocialChannels(socialLabels).filter((social) =>
    SOCIAL_TEXT_KEYS.includes(social.key),
  );

  return (
    <footer className="space-section pt-12 pb-8">
      <div className="page-container flex flex-col gap-grid-lg md:flex-row md:items-start md:justify-between">
        <Image
          src="/design/footer-portrait.webp"
          alt=""
          aria-hidden="true"
          width={400}
          height={400}
          className="h-40 w-40 shrink-0 rounded-full object-cover md:h-52 md:w-52"
        />

        <div className="flex flex-col gap-8 md:flex-row md:gap-16">
          <nav
            aria-label={dictionary.footer.navLabel}
            className="flex flex-col gap-grid"
          >
            <p className="text-sm font-semibold tracking-wide text-muted uppercase">
              {dictionary.footer.pagesLabel}
            </p>
            <ul className="flex list-none flex-col gap-2">
              {links.map((link) => (
                <li key={link.key}>
                  <Link
                    href={link.href}
                    className="rounded-sm font-display text-lg font-medium text-ink uppercase transition-colors hover:text-muted focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {socials.length > 0 ? (
            <nav
              aria-label={dictionary.footer.socialLabel}
              className="flex flex-col gap-grid"
            >
              <p className="text-sm font-semibold tracking-wide text-muted uppercase">
                {dictionary.footer.socialPagesLabel}
              </p>
              <ul className="flex list-none flex-col">
                {socials.map((social) => (
                  <li
                    key={social.key}
                    className="border-b border-zinc-200 py-2 first:border-t"
                  >
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-sm font-display text-lg font-medium text-ink uppercase transition-colors hover:text-muted focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>

        <TalkMiniForm
          labels={{
            talkLabel: dictionary.footer.talkLabel,
            talkNamePlaceholder: dictionary.footer.talkNamePlaceholder,
            workTogether: dictionary.footer.workTogether,
          }}
        />
      </div>

      <div className="page-container">
        <p className="space-section-sm border-t border-zinc-200 pt-5 text-xs text-muted">
          {dictionary.footer.copyright}
        </p>
      </div>
    </footer>
  );
}
