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
// (canvas 2980x3205). Panel gelap membulat (#444444); ukuran desktop
// memakai px desain lewat --f = 100vw/2980. Mobile memakai kartu gelap
// yang sama dengan layout flow biasa.
// Motion: entrance reveal (fadeUp) + hover lift pada link. Reduced motion
// → elemen langsung visible (tanpa transisi).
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

// Warna desain: panel #444444, garis #909090, label/placeholder #878787.
const PANEL_BG = "bg-[#444444]";
const RULE_COLOR = "border-[#909090]";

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

  // Kelas link nav desktop: Big Shoulders 112px desain, sedikit lebih
  // ramping dari glyph asli (scale-x 0.88) sesuai lebar teks desain.
  const navLinkClass =
    "rounded-sm font-display text-lg font-semibold text-white uppercase transition-colors hover:text-zinc-300 focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none lg:inline-block lg:-ml-[calc(3.4*var(--f))] lg:text-[calc(112*var(--f))] lg:leading-none lg:origin-left lg:scale-x-[0.88]";

  return (
    <footer className="relative pb-8 lg:mx-[calc(50%-50vw)] lg:h-[calc(3205*var(--f))] lg:w-screen lg:max-w-none lg:pb-0 lg:[--f:calc(100vw/2980)]">
      <Decoration
        name="javascript"
        className="-z-10"
        style={{
          left: "-7.15vw",
          top: "63.83vw",
          width: "18.78vw",
          height: "18.43vw",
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
      <div className="page-container lg:max-w-none">
        {/* Panel gelap membulat — di mobile jadi kartu, di lg presisi desain */}
        <div
          className={`relative rounded-[2rem] px-6 pt-10 pb-12 md:px-10 lg:absolute lg:left-[calc(309*var(--f))] lg:top-[calc(181*var(--f))] lg:h-[calc(2796*var(--f))] lg:w-[calc(2363*var(--f))] lg:rounded-[calc(120*var(--f))] lg:p-0 ${PANEL_BG}`}
        >
          <motion.div
            variants={fadeUp}
            initial={motionInitial}
            whileInView="visible"
            className="lg:absolute lg:inset-0"
          >
            {/* Band judul */}
            <p className="mb-8 text-center font-display text-[2.5rem] leading-none font-semibold text-white uppercase md:text-5xl lg:absolute lg:top-[calc(115*var(--f))] lg:right-0 lg:left-0 lg:mb-0 lg:text-[calc(280*var(--f))] lg:scale-x-[0.904]">
              {dictionary.footer.bandTitle}
            </p>

            <div className="flex flex-col gap-grid-lg md:flex-row md:items-start md:justify-between lg:block lg:gap-0">
              <nav
                aria-label={dictionary.footer.navLabel}
                className="flex flex-col gap-grid-lg lg:absolute lg:top-[calc(606.5*var(--f))] lg:left-[calc(212*var(--f))] lg:block lg:w-[calc(674*var(--f))]"
              >
                <p className="text-sm leading-none font-normal text-zinc-300 uppercase lg:-ml-[calc(2*var(--f))] lg:text-[calc(52*var(--f))] lg:text-[#878787]">
                  {dictionary.footer.pagesLabel}
                </p>
                <ul className="flex list-none flex-col lg:mt-[calc(73.5*var(--f))] lg:w-full lg:border-t lg:border-t-[calc(3*var(--f))] lg:border-[#909090]">
                  {links.map((link) => (
                    <li
                      key={link.key}
                      className={`border-b py-2 first:border-t lg:flex lg:h-[calc(221.4*var(--f))] lg:items-center lg:border-b-[calc(3*var(--f))] lg:border-t-0 lg:py-0 lg:pt-[calc(6*var(--f))] ${RULE_COLOR}`}
                    >
                      <motion.span
                        whileHover={hoverLift.whileHover}
                        className="inline-block"
                      >
                        <Link href={link.href} className={navLinkClass}>
                          {link.label}
                        </Link>
                      </motion.span>
                    </li>
                  ))}
                </ul>
              </nav>

              <nav
                aria-label={dictionary.footer.socialLabel}
                className="flex flex-col gap-grid-lg lg:absolute lg:top-[calc(606.5*var(--f))] lg:left-[calc(987*var(--f))] lg:block lg:w-[calc(674*var(--f))]"
              >
                <p className="text-sm leading-none font-normal text-zinc-300 uppercase lg:-ml-[calc(2*var(--f))] lg:text-[calc(52*var(--f))] lg:text-[#878787]">
                  {dictionary.footer.socialPagesLabel}
                </p>
                <ul className="flex list-none flex-col lg:mt-[calc(73.5*var(--f))] lg:w-full lg:border-t lg:border-t-[calc(3*var(--f))] lg:border-[#909090]">
                  {socialItems.map((social) => (
                    <li
                      key={social.key}
                      className={`border-b py-2 first:border-t lg:flex lg:h-[calc(221.4*var(--f))] lg:items-center lg:border-b-[calc(3*var(--f))] lg:border-t-0 lg:py-0 lg:pt-[calc(6*var(--f))] ${RULE_COLOR}`}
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
                            className={navLinkClass}
                          >
                            {social.label}
                          </a>
                        </motion.span>
                      ) : (
                        <span className={navLinkClass}>{social.label}</span>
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

            <Image
              src="/design/footer-portrait-2.webp"
              alt=""
              aria-hidden="true"
              width={1275}
              height={2200}
              className="pointer-events-none mx-auto mt-10 hidden shrink-0 select-none object-contain md:block md:w-72 lg:absolute lg:top-[calc(575*var(--f))] lg:right-auto lg:left-[calc(1566*var(--f))] lg:z-10 lg:mt-0 lg:mx-0 lg:block lg:h-[calc(2200*var(--f))] lg:w-[calc(1275*var(--f))]"
            />
          </motion.div>
        </div>
      </div>
    </footer>
  );
}
