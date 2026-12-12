import { notFound } from "next/navigation";

import { AdminDashboard } from "@/components/AdminDashboard";
import { getAdminLanguage } from "@/lib/admin-language";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getAuthenticatedAdminUid } from "@/lib/admin-authorization";
import { getAdminDashboardOverview } from "@/lib/repositories/admin-dashboard-repository";

type PageParams = { params: Promise<{ lang: string }> };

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
