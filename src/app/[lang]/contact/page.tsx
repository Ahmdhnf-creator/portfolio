import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SocialLinks } from "@/components/SocialLinks";
import { buttonClasses } from "@/components/ui";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { createPageMetadata } from "@/i18n/metadata";
import { CV_HREF, hasCvFile } from "@/lib/cv";

type PageParams = { params: Promise<{ lang: string }> };

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return createPageMetadata({
    locale: lang,
    title: dictionary.nav.contact,
    description: dictionary.home.contact.intro,
    path: `/${lang}/contact`,
  });
}

export default async function ContactPage({ params }: PageParams) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);

  return (
    <div className="page-container flex max-w-3xl flex-col gap-8 pt-12 pb-16">
      <div className="flex flex-col gap-3">
        <h1 id="contact-page-title" className="text-h1 font-semibold text-ink">
          {dictionary.nav.contact}
        </h1>
        <p className="max-w-2xl text-lead text-muted">
          {dictionary.home.contact.intro}
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          {hasCvFile() ? (
            <a
              href={CV_HREF}
              download
              className={buttonClasses("primary", "md", "w-full sm:w-auto")}
            >
              {dictionary.nav.downloadCv}
            </a>
          ) : null}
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
      </div>
    </div>
  );
}
