"use client";

import { useEffect, useRef, useState } from "react";

const REVEAL_VARIANTS = ["from-up", "from-right", "zoom", "from-left"] as const;

// Terapkan variasi reveal ke anak langsung container; lapisan dekorasi
// ([data-decoration]) tidak dianimasikan dan tidak menggeser delay sibling.
export function applyRevealToChildren(container: Element) {
  let index = 0;
  for (const child of [...container.children]) {
    if (child.hasAttribute("data-decoration")) continue;
    const html = child as HTMLElement;
    html.dataset.reveal = REVEAL_VARIANTS[index % REVEAL_VARIANTS.length];
    html.style.transitionDelay = `${index * 140}ms`;
    index++;
  }
}

// Spike: reveal elemen saat masuk viewport (IntersectionObserver + CSS).
// Blok-blok langsung di dalam section muncul bergiliran dengan delay.
export function Reveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const container = el?.firstElementChild;
    if (!el || !container) return;
    applyRevealToChildren(container);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-revealed={shown} className={`reveal ${className}`}>
      {children}
    </div>
  );
}
