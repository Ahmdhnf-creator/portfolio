import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import en from "@/i18n/messages/en.json";

const { AboutSection } = await import("./AboutSection");

test("AboutSection renders id=about, labels, bio, striped photo with one alt, languages rows, no interactive elements", () => {
  const html = renderToStaticMarkup(<AboutSection labels={en.about} />);

  assert.match(html, /id="about"/);
  assert.ok(html.includes("ABOUT ME"));
  assert.ok(html.includes("CREATIVE DESIGNER AND WEB DEVELOPER"));
  assert.ok(html.includes("MY BIO"));
  assert.ok(html.includes("never running out of things to try."));

  // foto bergaris: satu gambar + dua pita putih
  assert.match(html, /about-portrait\.webp/);
  assert.match(html, /top-\[32\.7%\]/);
  assert.match(html, /top-\[66\.32%\]/);
  const altCount = html.match(/alt="Portrait of Ahmad Hanif Abqari"/g) ?? [];
  assert.equal(altCount.length, 1);

  // languages rows
  assert.ok(html.includes("Arabic"));
  assert.ok(html.includes("70%"));
  assert.ok(html.includes("English"));
  assert.ok(html.includes("50%"));
  assert.ok(html.includes("Indonesian"));
  assert.ok(html.includes("100%"));

  // responsive: desktop grid is lg-gated (1440), no sm:grid on root layout
  assert.match(html, /lg:grid-cols-/);

  // no interactive elements in this section
  assert.doesNotMatch(html, /<a /);
  assert.doesNotMatch(html, /<button/);
});

test("AboutSection uses motion element for entrance animation", () => {
  const html = renderToStaticMarkup(<AboutSection labels={en.about} />);

  // framer-motion merender motion elemen dengan state awal opacity:0
  assert.ok(
    html.includes('style="opacity:0;transform:translateY(20px)"'),
    "AboutSection harus menggunakan motion elemen dengan state awal",
  );

  // konten utama tetap muncul (regression)
  assert.match(html, /id="about"/);
  assert.ok(html.includes("ABOUT ME"));
});
