import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import en from "@/i18n/messages/en.json";

const { Hero } = await import("./Hero");

test("Hero renders AHMAD/HANIF block spans, position, font-display, portrait priority, 6 tool logos, no CTAs", () => {
  const html = renderToStaticMarkup(<Hero labels={en.home.hero} />);

  assert.match(html, /<span class="block">AHMAD<\/span>/);
  assert.match(html, /<span class="block">HANIF<\/span>/);
  assert.ok(html.includes("Creative Designer &amp; Developer"));
  assert.match(html, /font-display/);
  assert.match(html, /hero-portrait\.webp/);
  assert.ok(html.includes('alt="Portrait of Ahmad Hanif Abqari"'));
  // next/image priority renders as preload link in SSR markup
  assert.match(html, /rel="preload" as="image"/);

  for (const tool of [
    "figma",
    "inkscape",
    "canva",
    "html",
    "css",
    "javascript",
  ]) {
    assert.ok(
      html.includes(`tools%2F${tool}.png`) ||
        html.includes(`/design/tools/${tool}.png`),
      `missing tool logo: ${tool}`,
    );
  }
  // decorative tools: empty alt
  assert.match(html, /alt=""/);

  // no CTA buttons/links in hero (design has none)
  assert.doesNotMatch(html, /<a /);
  assert.doesNotMatch(html, /<button/);

  // white gradient fade potret: menghilangkan garis potong keras foto.
  // Mobile: fade linear hampir sepanjang tinggi foto (sesuai referensi
  // mobile, putih penuh ~11% dari bawah). Desktop: hanya 30% bawah.
  // z-[5]: di atas foto tapi di bawah teks (z-10) & dekorasi js (z-20).
  assert.match(
    html,
    /z-\[5\][^"]*bg-\[linear-gradient\(to_top,#fff_0%,#fff_12%,transparent_100%\)\]/,
  );
  assert.match(html, /lg:h-\[30%\]/);
  assert.match(html, /lg:from-white/);

  // mobile layout: full-bleed type, compressed display heading, mirrored portrait, compact tools
  assert.match(html, /max-lg:mx-\[calc\(50%-50vw\)\]/);
  assert.match(html, /max-lg:-mt-\[3\.78vw\]/);
  assert.match(html, /text-\[21\.3vw\]/);
  assert.match(html, /max-lg:text-\[clamp\(11px,2\.135vw,13px\)\]/);
  assert.match(html, /max-lg:scale-x-\[0\.9\]/);
  assert.match(html, /-scale-x-100/);
  assert.match(html, /w-\[61\.5vw\]/);
  assert.match(html, /max-lg:h-\[58\.5vw\]/);
  assert.match(html, /h-7 w-7/);
  assert.match(html, /h-\[22px\] w-\[22px\]/);
});

test("Hero uses motion elements for entrance animation", () => {
  const html = renderToStaticMarkup(<Hero labels={en.home.hero} />);

  // framer-motion merender motion elemen sebagai HTML biasa dengan inline
  // style untuk state awal (opacity:0, transform:translateY(20px))
  assert.ok(
    html.includes('style="opacity:0;transform:translateY(20px)"'),
    "Hero harus menggunakan motion elemen dari framer-motion dengan state awal",
  );

  // semua konten utama masih muncul (regression)
  assert.match(html, /<span class="block">AHMAD<\/span>/);
  assert.match(html, /<span class="block">HANIF<\/span>/);
  assert.ok(html.includes("Creative Designer &amp; Developer"));
  assert.match(html, /hero-portrait\.webp/);
});
