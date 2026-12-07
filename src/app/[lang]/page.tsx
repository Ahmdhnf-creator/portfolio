import { notFound } from "next/navigation";

import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";

// Placeholder sementara — task 044 membangun Hero sesungguhnya (§5.1:
// nama/posisi/CTA sudah di PRD). Sini hanya mendemokan sistem tipografi +
// container task 027 dengan teks placeholder §14 (bukan fakta baru).
export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  // Locale di luar id/en → 404 (pola resmi i18n Next 16).
  if (!hasLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);

  return (
    <div className="flex flex-1 flex-col justify-center gap-6 py-16">
      <h1 className="text-display font-semibold text-ink">
        {dictionary.meta.title}
      </h1>
      <p className="max-w-2xl text-lead text-muted">
        {dictionary.meta.description}
      </p>
    </div>
  );
}
