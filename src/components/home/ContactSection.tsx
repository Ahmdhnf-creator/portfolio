import { Decoration } from "@/components/Decoration";
import { InquiryForm } from "@/components/home/InquiryForm";
import type { Locale } from "@/i18n/config";

import en from "@/i18n/messages/en.json";

// Contact redesign (Task 5): kartu inquiry form di atas latar dekorasi css.
export function ContactSection({
  locale,
  labels,
}: {
  locale: Locale;
  labels: (typeof en)["home"]["contact"];
}) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative scroll-mt-24 lg:mx-[calc(50%-50vw)] lg:w-screen lg:max-w-none lg:[--c:calc(100vw/5953)] lg:px-[calc(614*var(--c))]"
    >
      <Decoration
        name="css"
        className="-z-10"
        style={{
          left: "40.01vw",
          top: "-24.19vw",
          width: "63.06vw",
          height: "52.07vw",
        }}
      />
      <div className="border border-zinc-200 bg-white px-6 py-12 md:px-16 md:py-20 lg:px-[calc(421*var(--c))] lg:pt-[calc(320*var(--c))] lg:pb-[calc(417*var(--c))]">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-grid-lg lg:max-w-none lg:gap-0">
          <div className="flex flex-col items-center gap-3 text-center lg:gap-0">
            <p className="text-sm leading-none font-normal text-ink uppercase md:text-base">
              {labels.label}
            </p>
            <h2
              id="contact-title"
              className="max-w-2xl font-display text-h1 leading-tight font-semibold text-ink uppercase lg:mt-[calc(57*var(--c))] lg:max-w-[10.5em] lg:text-[calc(5.963*var(--u))] lg:leading-[calc(368*var(--c))]"
            >
              {labels.heading}
            </h2>
          </div>
          <InquiryForm labels={labels} locale={locale} />
        </div>
      </div>
    </section>
  );
}
