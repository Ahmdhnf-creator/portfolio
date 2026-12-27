"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

import { Decoration } from "@/components/Decoration";
import { TalkMiniForm } from "@/components/TalkMiniForm";
import { type Locale, defaultLocale } from "@/i18n/config";
import { fadeUp, hoverLift } from "@/lib/motion";
import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";
import { listSocialChannels, type SocialKey } from "@/lib/social-channels";

// Footer redesign: mengikuti docs/design/sectionfooter/full section footer.png
// (canvas 5953x6400). Ukuran desktop memakai px desain lewat --f.
// Motion: entrance reveal (fadeUp) saat masuk viewport + hover lift pada
// link. Reduced motion → elemen langsung visible (tanpa transisi).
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
  const isReducedMotion = useReducedMotion();
  const motionInitial = isReducedMotion ? "visible" : "hidden";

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
  const socialLinks = listSocialChannels(socialLabels);
  const socialItems = SOCIAL_TEXT_KEYS.map((key) => ({
    key,
    label: socialLabels[key],
    href: socialLinks.find((social) => social.key === key)?.href ?? null,
  }));

  return (
    <footer className="relative pb-8 lg:mx-[calc(50%-50vw)] lg:w-screen lg:max-w-none lg:[--f:calc(100vw/5953)]">
      <Decoration
        name="javascript"
        className="-z-10"
        style={{
          left: "-7.97vw",
          top: "57.42vw",
          width: "19.35vw",
          height: "17.75vw",
        }}
      />
      <Decoration
        name="canva"
        className="z-[60]"
        style={{
          left: "81.05vw",
          bottom: "-10.31vw",
          width: "32.68vw",
          height: "24.61vw",
        }}
      />
      <div className="page-container lg:max-w-none lg:px-[calc(615*var(--f))]">
        {/* Band judul */}
        <div className="flex h-40 items-center justify-center bg-ink lg:h-[calc(916*var(--f))]">
          <p className="font-display text-2xl font-semibold text-white uppercase lg:text-[calc(5.963*var(--u))] lg:leading-none">
            {dictionary.footer.bandTitle}
          </p>
        </div>

        <div className="flex flex-col gap-grid-lg md:flex-row md:items-start md:justify-between lg:mt-[calc(314*var(--f))] lg:block">
          <motion.div
            variants={fadeUp}
            initial={motionInitial}
            whileInView="visible"
            className="flex flex-col gap-section"
          >
            <div className="flex flex-col gap-grid-lg md:flex-row md:gap-section lg:gap-[calc(203*var(--f))]">
              <nav
                aria-label={dictionary.footer.navLabel}
                className="flex flex-col gap-grid-lg lg:gap-0"
              >
                <p className="text-sm leading-none font-normal text-muted uppercase md:text-base">
                  {dictionary.footer.pagesLabel}
                </p>
                <ul className="flex list-none flex-col lg:mt-[calc(163*var(--f))] lg:w-[calc(1347*var(--f))]">
                  {links.map((link) => (
                    <li
                      key={link.key}
                      className="border-b border-zinc-200 py-2 first:border-t lg:flex lg:h-[calc(300*var(--f))] lg:items-center lg:border-t-0 lg:border-zinc-300 lg:py-0 lg:first:border-t-0"
                    >
                      <motion.span
                        whileHover={hoverLift.whileHover}
                        className="inline-block"
                      >
                        <Link
                          href={link.href}
                          className="rounded-sm font-display text-lg font-medium text-ink uppercase transition-colors hover:text-muted focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none lg:text-[calc(150*var(--f))] lg:leading-none"
                        >
                          {link.label}
                        </Link>
                      </motion.span>
                    </li>
                  ))}
                </ul>
              </nav>

              <nav
                aria-label={dictionary.footer.socialLabel}
                className="flex flex-col gap-grid-lg lg:gap-0"
              >
                <p className="text-sm leading-none font-normal text-muted uppercase md:text-base">
                  {dictionary.footer.socialPagesLabel}
                </p>
                <ul className="flex list-none flex-col lg:mt-[calc(163*var(--f))] lg:w-[calc(1347*var(--f))]">
                  {socialItems.map((social) => (
                    <li
                      key={social.key}
                      className="border-b border-zinc-200 py-2 first:border-t lg:flex lg:h-[calc(300*var(--f))] lg:items-center lg:border-t-0 lg:border-zinc-300 lg:py-0 lg:first:border-t-0"
                    >
                      {social.href ? (
                        <motion.span
                          whileHover={hoverLift.whileHover}
                          className="inline-block"
                        >
                          <a
                            href={social.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-sm font-display text-lg font-medium text-ink uppercase transition-colors hover:text-muted focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none lg:text-[calc(150*var(--f))] lg:leading-none"
                          >
                            {social.label}
                          </a>
                        </motion.span>
                      ) : (
                        <span className="font-display text-lg font-medium text-muted uppercase lg:text-[calc(150*var(--f))] lg:leading-none">
                          {social.label}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <TalkMiniForm
              labels={{
                talkLabel: dictionary.footer.talkLabel,
                talkNamePlaceholder: dictionary.footer.talkNamePlaceholder,
                workTogether: dictionary.footer.workTogether,
              }}
            />
          </motion.div>

          <Image
            src="/design/footer-portrait-2.webp"
            alt=""
            aria-hidden="true"
            width={1275}
            height={2200}
            className="hidden h-auto shrink-0 self-center object-contain md:w-72 lg:absolute lg:top-[calc(1600*var(--f))] lg:right-[calc(53*var(--f))] lg:block lg:w-[calc(2550*var(--f))]"
          />
        </div>
      </div>

      <div className="page-container lg:mt-[calc(100*var(--f))] lg:max-w-none lg:px-[calc(615*var(--f))]">
        <p className="space-section-sm border-t border-zinc-200 pt-5 text-xs text-muted lg:text-[calc(60*var(--f))]">
          {dictionary.footer.copyright}
        </p>
      </div>
    </footer>
  );
}
