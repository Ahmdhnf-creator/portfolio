import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { type Locale, hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { createPageMetadata } from "@/i18n/metadata";

const PORTRAIT_SRC = "[...]";
const PLACEHOLDER = "[...]";

type PageParams = { params: Promise<{ lang: string }> };

function hasImage(value: string): boolean {
  const trimmed = value.trim();
  return trimmed !== "" && trimmed !== PLACEHOLDER;
}

function validLocale(lang: string): Locale | null {
  return hasLocale(lang) ? lang : null;
}

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { lang } = await params;
  const locale = validLocale(lang);
  if (!locale) return {};
  const dictionary = await getDictionary(locale);
  return createPageMetadata({
    locale,
    title: dictionary.about.metadata.title,
    description: dictionary.about.metadata.description,
    path: `/${locale}/about`,
  });
}

export default async function AboutPage({ params }: PageParams) {
  const { lang } = await params;
  const locale = validLocale(lang);
  if (!locale) notFound();
  const dictionary = await getDictionary(locale);
  const about = dictionary.about;

  return (
    <div className="page-container flex flex-col gap-10 pt-12 pb-16">
      <h1 id="about-title" className="text-h1 font-semibold text-ink">
        {about.title}
      </h1>

      <section
        id="personal-introduction"
        aria-labelledby="personal-introduction-title"
        className="scroll-mt-24"
      >
        <div className="max-w-3xl rounded-2xl border border-zinc-200 bg-surface p-6 shadow-sm shadow-black/5 sm:p-8">
          <h2
            id="personal-introduction-title"
            className="text-h2 font-semibold text-ink"
          >
            {about.personalIntroduction.title}
          </h2>
          <p className="mt-4 text-lead leading-8 text-muted">
            {about.personalIntroduction.body}
          </p>
        </div>
      </section>

      <section
        id="skills-expertise"
        aria-labelledby="skills-expertise-title"
        className="scroll-mt-24"
      >
        <h2
          id="skills-expertise-title"
          className="text-h2 font-semibold text-ink"
        >
          {about.skills.title}
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {about.skills.groups.map((group) => (
            <article
              key={group.name}
              className="rounded-2xl border border-zinc-200 bg-surface p-5 shadow-sm shadow-black/5"
            >
              <h3 className="text-h3 font-semibold text-ink">{group.name}</h3>
              <ul className="mt-4 flex list-none flex-col gap-3">
                {group.items.map((item, index) => (
                  <li
                    key={`${group.name}-${index}`}
                    className="flex items-center gap-3 text-sm text-muted"
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-red-600"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section
        id="tools-technologies"
        aria-labelledby="tools-technologies-title"
        className="scroll-mt-24"
      >
        <h2
          id="tools-technologies-title"
          className="text-h2 font-semibold text-ink"
        >
          {about.tools.title}
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {about.tools.groups.map((group) => (
            <article
              key={group.name}
              className="rounded-2xl border border-zinc-200 bg-surface p-5 shadow-sm shadow-black/5"
            >
              <h3 className="text-h3 font-semibold text-ink">{group.name}</h3>
              <ul className="mt-4 grid list-none grid-cols-3 gap-3">
                {group.items.map((item, index) => (
                  <li key={`${group.name}-${index}`}>
                    <span
                      className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-3 text-center text-xs font-medium text-muted"
                      data-tool-placeholder
                    >
                      <span
                        aria-hidden="true"
                        className="h-5 w-5 rounded border border-zinc-300 bg-surface"
                      />
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <figure
        id="portrait"
        aria-label={about.portrait.alt}
        className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-zinc-200 bg-surface p-3 shadow-sm shadow-black/5"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-zinc-50">
          {hasImage(PORTRAIT_SRC) ? (
            <Image
              src={PORTRAIT_SRC}
              alt={about.portrait.alt}
              fill
              sizes="(min-width: 768px) 32rem, 100vw"
              className="object-contain object-center"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center p-4 text-sm text-muted">
              {about.portrait.pending}
            </span>
          )}
        </div>
      </figure>
    </div>
  );
}
