import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminDashboard } from "@/components/AdminDashboard";
import { getAdminLanguage } from "@/lib/admin-language";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { adminPageMetadata } from "@/i18n/metadata";
import { getAuthenticatedAdminUid } from "@/lib/admin-authorization";
import { getAdminDashboardOverview } from "@/lib/repositories/admin-dashboard-repository";

type PageParams = { params: Promise<{ lang: string }> };

// Dashboard admin selalu dinamis (cookie sesi + cek perangkat ke database),
// jadi route ini sengaja "blocking" agar tidak diperingatkan soal instant
// prerendering (Next 16 Cache Components).
export const instant = false;

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return adminPageMetadata(dictionary.adminDashboard.title);
}

export default async function AdminDashboardPage({ params }: PageParams) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const renderLocale = await getAdminLanguage();
  const [dictionary, overview] = await Promise.all([
    getDictionary(renderLocale),
    getAdminDashboardOverview(getAuthenticatedAdminUid),
  ]);

  return (
    <AdminDashboard
      locale={renderLocale}
      labels={dictionary.adminDashboard}
      overview={overview}
    />
  );
}
