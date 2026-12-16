import en from "@/i18n/messages/en.json";

// TrustedBySection redesign (Task 4): label + heading terpusat,
// grid 2 kolom berisi 4 kartu institusi/acara.
export function TrustedBySection({
  labels,
}: {
  labels: (typeof en)["home"]["trusted"];
}) {
  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="scroll-mt-24 space-section"
    >
      <div className="flex flex-col items-center gap-grid-lg">
        <div className="flex flex-col items-center gap-grid text-center">
          <p className="text-sm font-semibold tracking-wide text-muted uppercase">
            {labels.label}
          </p>
          <h2
            id="experience-title"
            className="font-display text-h1 leading-tight font-semibold text-ink uppercase"
          >
            {labels.heading}
          </h2>
        </div>

        <ul className="grid w-full list-none gap-grid sm:grid-cols-2">
          {labels.cards.map((card) => (
            <li
              key={card.name}
              className="flex flex-col gap-grid border border-zinc-200 p-5"
            >
              <p className="font-display text-lg font-semibold text-ink uppercase">
                {card.name}
              </p>
              <p className="text-sm leading-6 text-muted">{card.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
