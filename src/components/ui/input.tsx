import type { ComponentPropsWithoutRef } from "react";

// Input teks (§9.3: label & hint/error diurus FormField — komponen ini
// murni kontrol; aria-describedby/aria-invalid disuntik FormField).
const BASE =
  "w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus-visible:ring-2 focus-visible:ring-ink/20 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-muted";

const STATE = {
  idle: "border-zinc-300 focus-visible:border-ink",
  invalid:
    "border-red-600 focus-visible:border-red-600 focus-visible:ring-red-600/20",
};

type InputProps = ComponentPropsWithoutRef<"input"> & {
  invalid?: boolean;
};

export function Input({ invalid = false, className, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={[BASE, invalid ? STATE.invalid : STATE.idle, className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
