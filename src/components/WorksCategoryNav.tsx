import Link from "next/link";

import type { WorksCategoryKey } from "@/lib/works-categories";

export type WorksCategoryTile = {
  key: WorksCategoryKey;
  label: string;
  href: string | null;
  count: number;
  active: boolean;
  available: boolean;
};

const tileClasses =
  "flex w-full flex-col items-start gap-1 rounded-2xl border p-4 text-left shadow-sm shadow-black/5 transition-colors focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none sm:p-5";

export function WorksCategoryNav({
  label,
  tiles,
}: {
  label: string;
  tiles: WorksCategoryTile[];
}) {
  return (
    <nav aria-label={label}>
      <ul className="grid list-none grid-cols-1 gap-4 sm:grid-cols-3">
        {tiles.map((tile) => (
          <li key={tile.key}>
            {tile.available && tile.href ? (
              <Link
                href={tile.href}
                aria-current={tile.active ? "true" : undefined}
                className={`${tileClasses} ${
                  tile.active
                    ? "border-ink bg-ink text-white"
                    : "border-zinc-200 bg-surface text-ink hover:border-ink"
                }`}
              >
                <span className="font-display text-h3 font-semibold">
                  {tile.label}
                </span>
                <span
                  className={
                    tile.active ? "text-sm text-white/80" : "text-sm text-muted"
                  }
                >
                  {tile.count}
                </span>
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className={`${tileClasses} cursor-not-allowed border-dashed border-zinc-300 bg-zinc-50 text-zinc-400`}
              >
                <span className="font-display text-h3 font-semibold">
                  {tile.label}
                </span>
                <span className="text-sm">{tile.count}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
