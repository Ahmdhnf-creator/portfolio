import type { ComponentPropsWithoutRef } from "react";

// Select native (paling aksesibel: keyboard & pembaca layar bawaan
// browser). Panah kustom via appearance-none + chevron SVG data-URI.
const BASE =
  "w-full appearance-none rounded-lg border bg-surface bg-[length:14px] bg-[right_0.85rem_center] bg-no-repeat px-3.5 py-2.5 pr-9 text-sm text-ink focus-visible:ring-2 focus-visible:ring-ink/20 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-muted";

const CHEVRON =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23777777' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";

const STATE = {
  idle: "border-zinc-300 focus-visible:border-ink",
  invalid:
    "border-red-600 focus-visible:border-red-600 focus-visible:ring-red-600/20",
};

type SelectProps = ComponentPropsWithoutRef<"select"> & {
  invalid?: boolean;
};

export function Select({ invalid = false, className, ...props }: SelectProps) {
  return (
    <select
      aria-invalid={invalid || undefined}
      style={{ backgroundImage: CHEVRON }}
      className={[BASE, invalid ? STATE.invalid : STATE.idle, className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
