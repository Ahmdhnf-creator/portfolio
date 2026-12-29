import type { CSSProperties } from "react";

const DECORATIONS = {
  canva: { src: "/design/assethiasan/canva.webp", width: 996, height: 729 },
  css: { src: "/design/assethiasan/css.webp", width: 1874, height: 1585 },
  figma: {
    src: "/design/assethiasan/figma.webp",
    width: 1838,
    height: 2168,
  },
  html: { src: "/design/assethiasan/html.webp", width: 1678, height: 1678 },
  inkscape: {
    src: "/design/assethiasan/inkscape.webp",
    width: 1018,
    height: 734,
  },
  javascript: {
    src: "/design/assethiasan/javascript.webp",
    width: 837,
    height: 851,
  },
} as const;

export type DecorationName = keyof typeof DECORATIONS;

// Dekorasi latar dari docs/design/assethiasan. Non-interaktif dan
// disembunyikan dari pembaca layar; default hanya tampil di desktop (lg+),
// `mobileOnly` menampilkannya di bawah lg saja (varian mobile).
export function Decoration({
  name,
  className = "",
  style,
  mobileOnly = false,
}: {
  name: DecorationName;
  className?: string;
  style?: CSSProperties;
  mobileOnly?: boolean;
}) {
  const asset = DECORATIONS[name];

  return (
    <span
      data-decoration=""
      aria-hidden="true"
      style={style}
      className={`pointer-events-none absolute select-none ${mobileOnly ? "lg:hidden" : "hidden lg:block"} ${className}`.trim()}
    >
      <img
        src={asset.src}
        alt=""
        aria-hidden="true"
        width={asset.width}
        height={asset.height}
        decoding="async"
        className="object-fill h-full w-full"
      />
    </span>
  );
}
