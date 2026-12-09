import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { createPageMetadata } from "@/i18n/metadata";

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
      {/* 1. Hero — task 044 */}
      <section
        id="hero"
        aria-label={dictionary.home.sections.hero}
        className="scroll-mt-24"
      />
      {/* 2. About Preview — task 045 */}
      <section
        id="about-preview"
        aria-label={dictionary.home.sections.aboutPreview}
        className="scroll-mt-24"
      />
      {/* 3. Expertise — task 046 */}
      <section
        id="expertise"
        aria-label={dictionary.home.sections.expertise}
        className="scroll-mt-24"
      />
      {/* 4. Featured Works — task 047 */}
      <section
        id="featured-works"
        aria-label={dictionary.home.sections.featuredWorks}
        className="scroll-mt-24"
      />
      {/* 5. Contact — task 048 */}
      <section
        id="contact"
        aria-label={dictionary.home.sections.contact}
        className="scroll-mt-24"
      />
    </div>
  );
}
