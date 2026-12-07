import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { LanguageSwitch } from "@/components/LanguageSwitch";
import { defaultLocale, hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Root layout berada di dalam [lang] (pola resmi i18n Next 16) —
// generateStaticParams wajib karena Cache Components aktif: kedua locale
// di-prerender (/en dan /id).
export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

// Judul & deskripsi ikut diterjemahkan (PRD §8) — nilai placeholder sesuai
// konvensi konten pending PRD §14 (bukan fakta yang dikarang).
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return {
    title: dictionary.meta.title,
    description: dictionary.meta.description,
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  // Locale tidak valid → halaman memanggil notFound() (pola guide Next 16);
  // layout tidak melempar — cukup memakai nilai valid untuk html lang.
  const locale = hasLocale(lang) ? lang : defaultLocale;

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="flex items-center justify-end p-4">
          <LanguageSwitch locale={locale} />
        </header>
        {/* Shell responsif publik (§9.2): container + tipografi global. */}
        <main className="page-container flex flex-1 flex-col py-10">
          {children}
        </main>
      </body>
    </html>
  );
}
