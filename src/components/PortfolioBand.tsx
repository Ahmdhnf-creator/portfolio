import { type Locale, defaultLocale } from "@/i18n/config";
import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

const messages: Record<Locale, typeof en> = { en, id };

// PortfolioBand (Task 2 redesign): pita gelap "PERSONAL PORTFOLIO"
// antara section kontak dan footer.
export function PortfolioBand({ locale }: { locale: Locale }) {
  const dictionary = messages[locale] ?? messages[defaultLocale];

  return (
    <div className="bg-ink px-4 py-10 text-center md:py-14">
      <p className="font-display text-display font-semibold tracking-tight text-white uppercase">
        {dictionary.footer.bandTitle}
      </p>
    </div>
  );
}
