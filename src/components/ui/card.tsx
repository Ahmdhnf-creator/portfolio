import type { ComponentPropsWithoutRef } from "react";

// Kartu kontainer (latar #FFFFFF §9.1; border netral halus).
type CardProps = ComponentPropsWithoutRef<"div">;

export function Card({ className, ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-zinc-200 bg-surface p-5 ${className ?? ""}`}
      {...props}
    />
  );
}
