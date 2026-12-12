import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminLoginForm } from "@/components/AdminLoginForm";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { createPageMetadata } from "@/i18n/metadata";

type PageParams = { params: Promise<{ lang: string }> };

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return createPageMetadata({
    locale: lang,
    title: dictionary.adminLogin.title,
    description: dictionary.adminLogin.title,
    path: `/${lang}/admin/login`,
  });
}

export default async function AdminLoginPage({ params }: PageParams) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const login = dictionary.adminLogin;

  return (
    <section
      aria-labelledby="admin-login-title"
      className="mx-auto flex w-full max-w-lg flex-col items-center gap-8 py-8"
    >
      <h1 id="admin-login-title" className="text-h1 font-semibold text-ink">
        {login.title}
      </h1>
      <AdminLoginForm
        labels={login}
        forgotPasswordHref={`/${lang}/admin/forgot-password`}
        lang={lang}
        feedback={dictionary.adminFeedback}
      />
    </section>
  );
}
