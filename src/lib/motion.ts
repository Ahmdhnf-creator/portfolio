import type { Variants, HTMLMotionProps } from "framer-motion";

// Shared motion variants untuk animasi entrance dan hover di seluruh
// komponen publik. Reduced motion ditangani oleh useReducedMotion()
// di komponen pemakai, bukan di sini.

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

export const hoverLift: Pick<HTMLMotionProps<"div">, "whileHover"> = {
  whileHover: { y: -4, transition: { duration: 0.2, ease: "easeOut" as const } },
};
