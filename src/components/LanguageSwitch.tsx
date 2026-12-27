"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  LOCALE_COOKIE,
  defaultLocale,
  locales,
  type Locale,
} from "@/i18n/config";
import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

// Pengalih bahasa (PRD §4.1 navbar + §6.1 sidebar admin): komponen
// self-contained — cukup terima `locale`, tanpa prop terjemahan — supaya
// bisa dipasang di public maupun admin. Label diambil langsung dari file
// pesan (kedua bahasa ikut ter-bundle; ukurannya kecil).
const messages: Record<Locale, typeof en> = { en, id };

type LanguageSwitchProps = {
  locale: Locale;
  className?: string;
  onSelect?: (target: Locale) => void | Promise<void>;
  // "boxed" (default) untuk admin; "plain" mengikuti desain navbar publik
  // (pill gelap hanya untuk bahasa aktif, tanpa bingkai luar).
  variant?: "boxed" | "plain";
};

export function LanguageSwitch({
  locale,
  className,
  onSelect,
  variant = "boxed",
}: LanguageSwitchProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dictionary = messages[locale] ?? messages[defaultLocale];

  // Path yang sama di bawah locale lain: /en/about -> /id/about.
  function hrefFor(target: Locale): string {
    const segments = (pathname ?? "").split("/");
    segments[1] = target;
    return segments.join("/") || "/";
  }

  // Pilihan manual disimpan & menjadi prioritas kunjungan berikutnya
  // (PRD §8) — dibaca proxy dari cookie NEXT_LOCALE.
  function cookieFor(target: Locale): string {
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    return `${LOCALE_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax${secure}`;
  }

  const plain = variant === "plain";

  return (
    <div
      role="group"
      aria-label={dictionary.language.label}
      className={`inline-flex items-center ${
        plain
          ? "gap-3 text-sm font-normal md:text-base md:leading-none"
          : "gap-0.5 rounded-full border border-zinc-200 bg-white/80 p-0.5 text-sm font-medium dark:border-zinc-700 dark:bg-black/60"
      } ${className ?? ""}`}
    >
      {locales.map((target) => (
        <Link
          key={target}
          href={hrefFor(target)}
          hrefLang={target}
          lang={target}
          aria-label={dictionary.language.names[target]}
          aria-current={target === locale ? "true" : undefined}
          onClick={async (event) => {
            // Mutasi cookie hanya di dalam event handler (PRD §8).
            document.cookie = cookieFor(target);
            if (!onSelect) return;
            event.preventDefault();
            await onSelect(target);
            router.push(hrefFor(target));
          }}
          className={
            plain
              ? `rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none ${
                  target === locale
                    ? "bg-zinc-900 px-4 py-1 text-white"
                    : "px-1 text-zinc-600 hover:text-zinc-950"
                }`
              : `rounded-full px-2.5 py-1 transition-colors focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none ${
                  target === locale
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
                }`
          }
        >
          {target.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
