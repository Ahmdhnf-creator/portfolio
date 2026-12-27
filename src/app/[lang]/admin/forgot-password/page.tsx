import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";
import { ToastProvider } from "@/components/ui";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { adminPageMetadata } from "@/i18n/metadata";

type PageParams = { params: Promise<{ lang: string }> };

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return adminPageMetadata(dictionary.adminForgotPassword.title);
}

export default async function ForgotPasswordPage({ params }: PageParams) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = await getDictionary(lang);
  const labels = dictionary.adminForgotPassword;

  return (
    <section
      aria-labelledby="forgot-password-title"
      className="mx-auto flex w-full max-w-lg flex-col items-center gap-8 py-8"
    >
      <h1 id="forgot-password-title" className="text-h1 font-semibold text-ink">
        {labels.title}
      </h1>
      <ToastProvider closeLabel={dictionary.adminFeedback.dismiss}>
        <ForgotPasswordForm
          labels={labels}
          lang={lang}
          loginHref={`/${lang}/admin/login`}
          feedback={dictionary.adminFeedback}
        />
      </ToastProvider>
    </section>
  );
}
