"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";

import { buttonClasses } from "@/components/ui";
import { defaultLocale, hasLocale } from "@/i18n/config";
import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

// Route error boundary (task 092; Next 16 `error.tsx`): unexpected render
// errors below `[lang]` show a safe localized fallback. The caught error
// detail/digest is never rendered (no sensitive leak); retry re-renders
// the segment. Built-in logging only (browser console, §11).
const messages = { en, id };

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const params = useParams();
  const langParam = typeof params.lang === "string" ? params.lang : undefined;
  const locale = langParam && hasLocale(langParam) ? langParam : defaultLocale;
  const copy = messages[locale].errorPage;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      aria-labelledby="error-title"
      className="page-container flex flex-1 flex-col items-center justify-center gap-6 py-16 text-center"
    >
      <h1 id="error-title" className="max-w-xl text-h1 font-semibold text-ink">
        {copy.title}
      </h1>
      <p role="alert" className="max-w-md text-lead text-muted">
        {copy.message}
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className={buttonClasses("primary", "md")}
      >
        {copy.retry}
      </button>
    </main>
  );
}
