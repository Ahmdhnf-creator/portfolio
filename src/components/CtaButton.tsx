import type { ComponentPropsWithoutRef } from "react";
import { motion } from "framer-motion";

// CtaButton — shared dark pill with white circle arrow (Task 1 redesign).
// Renders <motion.a> when href provided, else <motion.button>.
// Motion: whileHover scale sedikit, whileTap scale mengecil.
export function CtaButton({
  href,
  type = "button",
  children,
  className = "",
  disabled = false,
  onClick,
}: {
  href?: string;
  type?: ComponentPropsWithoutRef<"button">["type"];
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  const baseClasses =
    "inline-flex items-center justify-between gap-4 rounded-full bg-ink pl-6 pr-2 py-2 text-sm font-medium text-white transition-colors hover:bg-ink/90 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none";
  const circleClasses =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ink";
  const arrowSvg = (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );

  const hover = { whileHover: { scale: 1.02 }, whileTap: { scale: 0.98 } };

  if (href) {
    return (
      <motion.a
        href={href}
        onClick={onClick}
        className={`${baseClasses} ${className}`}
        {...hover}
      >
        {children}
        <span className={circleClasses}>{arrowSvg}</span>
      </motion.a>
    );
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} disabled:pointer-events-none disabled:opacity-50 ${className}`}
      {...hover}
    >
      {children}
      <span className={circleClasses}>{arrowSvg}</span>
    </motion.button>
  );
}
