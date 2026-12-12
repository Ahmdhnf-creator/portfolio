import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ResetPasswordForm } from "@/components/ResetPasswordForm";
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
    title: dictionary.adminResetPassword.title,
    description: dictionary.adminResetPassword.title,
    path: `/${lang}/admin/reset-password`,
  });
}

export default async function ResetPasswordPage({ params }: PageParams) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const labels = dictionary.adminResetPassword;

  return (
    <section
      aria-labelledby="reset-password-title"
      className="mx-auto flex w-full max-w-lg flex-col items-center gap-8 py-8"
    >
      <h1 id="reset-password-title" className="text-h1 font-semibold text-ink">
        {labels.title}
      </h1>
      <ResetPasswordForm
        labels={labels}
        lang={lang}
        loginHref={`/${lang}/admin/login`}
        feedback={dictionary.adminFeedback}
      />
    </section>
  );
}
