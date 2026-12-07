import type { ComponentPropsWithoutRef } from "react";

// Toggle switch — checkbox native ber-role="switch": keyboard (Space)
// dan pembaca layar bawaan (§9.3); tampilan via peer-* setelah input.
type SwitchProps = Omit<
  ComponentPropsWithoutRef<"input">,
  "type" | "checked" | "onChange"
> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
};

export function Switch({
  checked,
  onCheckedChange,
  label,
  disabled,
  className,
  ...props
}: SwitchProps) {
  return (
    <label
      className={`inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink ${disabled ? "cursor-not-allowed opacity-50" : ""} ${className ?? ""}`}
    >
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onCheckedChange(event.target.checked)}
        className="peer sr-only"
        {...props}
      />
      <span
        aria-hidden="true"
        className="relative h-6 w-11 shrink-0 rounded-full bg-zinc-200 transition-colors after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-ink peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-ink/30 peer-focus-visible:outline-none"
      />
      <span>{label}</span>
    </label>
  );
}
