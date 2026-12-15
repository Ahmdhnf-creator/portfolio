import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { Big_Shoulders, Poppins } from "next/font/google";
import { headers } from "next/headers";

import { getAdminLanguage } from "@/lib/admin-language";
import { getAdminTheme } from "@/lib/admin-theme";
import { AdminLayout } from "@/components/AdminLayout";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { type Locale, defaultLocale, hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { SITE_NAME, baseUrl, metaText } from "@/i18n/metadata";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bigShoulders = Big_Shoulders({
  variable: "--font-big-shoulders",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
  const metadataBaseUrl = baseUrl(); // SITE_URL / Vercel; `[...]` pending
  return {
    title: metaText(dictionary.meta.title, SITE_NAME),
    description: metaText(dictionary.meta.description, SITE_NAME),
    // Halaman memakai `createPageMetadata` per-locale + per-halaman;
    // `metadataBase` di sini hanya me-resolve URL relatif (canonical +
    // share image) bila URL produksi pemilik tersedia. Tidak mengarang.
    ...(metadataBaseUrl ? { metadataBase: metadataBaseUrl } : {}),
  };
}

async function SiteShell({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const isAdminDashboard =
    (await headers()).get("x-admin-dashboard") === "true";
  const renderLocale = isAdminDashboard ? await getAdminLanguage() : locale;
  const renderTheme = isAdminDashboard ? await getAdminTheme() : "light";
  const dictionary = await getDictionary(renderLocale);

  if (isAdminDashboard) {
    return (
      <AdminLayout
        locale={renderLocale}
        theme={renderTheme}
        labels={dictionary.adminSidebar}
        logoutLabels={dictionary.adminLogout}
        themeLabels={dictionary.adminTheme}
        feedbackLabels={dictionary.adminFeedback}
      >
        {children}
      </AdminLayout>
    );
  }

  return (
    <>
      {/* Navbar Floating Capsule sticky + mobile + CV + language switch
          (§4.1, task 028); z-index di atas konten; <main> tidak memiliki
          overflow agar sticky bekerja relatif terhadap scroll body. */}
      <Navbar locale={locale} />
      {/* Shell responsif publik (§9.2): container + tipografi global. */}
      <main
        id="main-content"
        tabIndex={-1}
        className="page-container flex flex-1 flex-col py-10 focus:outline-none"
      >
        {children}
      </main>
      {/* Footer Creative (§5.5, task 029): identitas + tagline + tautan
          utama + sosial (task 007, render bila terisi) + copyright. */}
      <Footer locale={locale} />
    </>
  );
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
      className={`${geistSans.variable} ${geistMono.variable} ${bigShoulders.variable} ${poppins.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <SiteShell locale={locale}>{children}</SiteShell>
        </Suspense>
      </body>
    </html>
  );
}
