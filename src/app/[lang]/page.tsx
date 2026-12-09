import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectCard } from "@/components/ProjectCard";
import { SocialLinks } from "@/components/SocialLinks";
import { buttonClasses } from "@/components/ui";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { createPageMetadata } from "@/i18n/metadata";
import { MAX_FEATURED } from "@/lib/project-featured";
import { listPublishedProjects } from "@/lib/repositories/project-repository";

// Home skeleton task 043 (§5.1): urutan section pasti tidak ditambah /
// diubah. Konten final diisi tasks 044 Hero, 045 About Preview, 046
// Expertise, 047 Featured Works, 048 Contact. Navbar + Footer global.
// Semua `aria-label` terjemahan id + en; no hardcoded konten; no fakta
// diarang; `[...]`, no rendered placeholder perlu. `scroll-mt` sticky;
// responsive inherited + `page-container`; sections kosong untuk content.
//
// Metadata dasar task 031: judul + deskripsi per halaman id/en (value
// `[...]` pending pemilik, bukan fakta diarang); canonical + hreflang
// id/en + x-default `/id|en`, Open Graph + twitter basic. Pola
// `createPageMetadata` siap untuk About/Works/Contact (049–051).
// Foto portrait natural pending pemilik task 008. `[...]` = jangan render
// `img src="[...]"`, jangan membuat foto palsu. Isi `/portrait.jpg`
// (letak `public/portrait.jpg`) atau URL + remotePatterns final; tidak
// mengubah `alt` / no-crop. CTA hanya Works + Contact.
const PORTRAIT_SRC: string = "[...]";
const hasPortrait = PORTRAIT_SRC.trim() !== "" && PORTRAIT_SRC !== "[...]";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};

  const dictionary = await getDictionary(lang);
  return createPageMetadata({
    locale: lang,
    title: dictionary.meta.title,
    description: dictionary.meta.description,
    path: `/${lang}`,
  });
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  // Locale di luar id/en → 404 (pola resmi i18n Next 16).
  if (!hasLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);

  return (
    <div className="flex flex-col gap-16 py-8 md:gap-24 md:py-12">
      {/* 1. Hero — task 044. Typography Focus + Creative Motion + natural
          portrait + CTA Works + Contact. No extra CTA. */}
      <section
        id="hero"
        aria-label={dictionary.home.sections.hero}
        className="scroll-mt-24"
      >
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="flex max-w-2xl flex-col items-start gap-6">
            <h1 className="hero-reveal hero-reveal-delay-1 text-display font-semibold text-ink">
              {dictionary.home.hero.name}
            </h1>
            <p className="hero-reveal hero-reveal-delay-2 text-h3 text-muted">
              {dictionary.home.hero.position}
            </p>
            <div className="hero-reveal hero-reveal-delay-3 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/${lang}/works`}
                className={buttonClasses("primary", "md")}
              >
                {dictionary.home.hero.exploreMyWork}
              </Link>
              <Link
                href={`/${lang}/contact`}
                className={buttonClasses("secondary", "md")}
              >
                {dictionary.home.hero.getInTouch}
              </Link>
            </div>
          </div>

          <div className="hero-reveal hero-reveal-delay-4 relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50 shadow-xl shadow-black/5">
            {hasPortrait ? (
              <Image
                src={PORTRAIT_SRC}
                alt={dictionary.home.hero.portraitAlt}
                fill
                sizes="(min-width: 1024px) 32rem, (min-width: 640px) 32rem, 100vw"
                className="object-contain object-center" // natural portrait, no crop
                priority
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-full w-full items-center justify-center p-8"
              >
                <span className="rounded-full border border-dashed border-zinc-300 px-4 py-2 text-sm font-medium text-muted">
                  [...]
                </span>
              </div>
            )}
          </div>
        </div>
      </section>
      {/* 2. About Preview — task 045. Pengenalan singkat + About; content
          final task 004 + konten pending `[...]`; no invented. */}
      <section
        id="about-preview"
        aria-label={dictionary.home.sections.aboutPreview}
        className="scroll-mt-24"
      >
        <div className="flex max-w-3xl flex-col items-start gap-5">
          <p className="text-lead text-muted">
            {dictionary.home.aboutPreview.intro}
          </p>
          <Link
            href={`/${lang}/about`}
            className={buttonClasses("secondary", "md")}
          >
            {dictionary.home.aboutPreview.cta}
          </Link>
        </div>
      </section>
      {/* 3. Expertise — task 046. Empat bidang pasti; no extra + no
          hardcoded; order + content from PRD + task006. */}
      <section
        id="expertise"
        aria-labelledby="expertise-title"
        className="scroll-mt-24"
      >
        <div className="flex flex-col gap-8">
          <h2 id="expertise-title" className="text-h2 font-semibold text-ink">
            {dictionary.home.sections.expertise}
          </h2>
          <ul className="grid list-none gap-4 sm:grid-cols-2">
            <li className="rounded-2xl border border-zinc-200 bg-surface p-5">
              <p className="text-h3 font-medium text-ink">
                {dictionary.home.expertise.graphicDesign}
              </p>
            </li>
            <li className="rounded-2xl border border-zinc-200 bg-surface p-5">
              <p className="text-h3 font-medium text-ink">
                {dictionary.home.expertise.uiUxDesign}
              </p>
            </li>
            <li className="rounded-2xl border border-zinc-200 bg-surface p-5">
              <p className="text-h3 font-medium text-ink">
                {dictionary.home.expertise.webDevelopment}
              </p>
            </li>
            <li className="rounded-2xl border border-zinc-200 bg-surface p-5">
              <p className="text-h3 font-medium text-ink">
                {dictionary.home.expertise.appDevelopment}
              </p>
            </li>
          </ul>
        </div>
      </section>
      {/* 4. Featured Works — task 047. maksimal tiga Featured + ordering +
          Featured label + rendered Featured + category + subcategory +
          thumbnail + responsive. Reuse `ProjectCard`; modal task054 +
          Featured rendered + revalidate + query + ordering + rendered. */}
      <section
        id="featured-works"
        aria-labelledby="featured-works-title"
        className="scroll-mt-24"
      >
        <div className="flex flex-col gap-8">
          <h2
            id="featured-works-title"
            className="text-h2 font-semibold text-ink"
          >
            {dictionary.home.sections.featuredWorks}
          </h2>
          <ul className="grid list-none gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(await listPublishedProjects())
              .filter((project) => project.featured)
              .slice(0, MAX_FEATURED)
              .map((project) => (
                <li key={project.id}>
                  <ProjectCard
                    project={project}
                    featuredLabel={dictionary.home.featuredWorks.featuredLabel}
                    closeLabel={dictionary.works.modal.close}
                  />
                </li>
              ))}
          </ul>
        </div>
      </section>
      {/* 5. Contact — task 048. Kontak + sosial + Contact + no form;
          Contact + social `[...]` pending pemilik task007. */}
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="scroll-mt-24"
      >
        <div className="flex max-w-3xl flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h2 id="contact-title" className="text-h2 font-semibold text-ink">
              {dictionary.home.sections.contact}
            </h2>
            <p className="max-w-2xl text-lead text-muted">
              {dictionary.home.contact.intro}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={`/${lang}/contact`}
              className={buttonClasses("primary", "md")}
            >
              {dictionary.nav.contact}
            </Link>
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
      </section>
    </div>
  );
}
