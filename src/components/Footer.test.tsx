import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Footer } from "./Footer";
import { PortfolioBand } from "./PortfolioBand";

test("responsive footer: page-container + flex-col mobile → md:flex-row desktop, anchor links, band, photo, no social column when placeholder (094)", () => {
  for (const locale of ["en", "id"] as const) {
    const html = renderToStaticMarkup(
      <>
        <PortfolioBand locale={locale} />
        <Footer locale={locale} />
      </>,
    );

    assert.match(html, /page-container/);
    assert.match(html, /flex-col/);
    assert.match(html, /md:flex-row/);
    assert.match(html, /md:justify-between/);
    assert.match(html, /focus-visible/);

    // anchor links to home page sections
    assert.match(html, new RegExp(`href="/${locale}#about"`));
    assert.match(html, new RegExp(`href="/${locale}#workflow"`));
    assert.match(html, new RegExp(`href="/${locale}#experience"`));
    assert.match(html, new RegExp(`href="/${locale}#contact"`));

    // NO route links to /about or /contact
    assert.doesNotMatch(html, new RegExp(`href="/${locale}/about"`));
    assert.doesNotMatch(html, new RegExp(`href="/${locale}/contact"`));

    // Portfolio band text
    assert.match(html, /PERSONAL PORTFOLIO/);
    assert.match(html, /font-display/);

    // footer portrait photo (next/image rewrites src to optimizer URL)
    assert.match(html, /footer-portrait-2\.webp/);
    assert.match(html, /aria-hidden/);

    // desain baru: panel gelap membulat, tanpa baris copyright
    assert.match(html, /bg-\[#444444\]/);
    assert.match(html, /rounded-\[2rem\]/);
    assert.doesNotMatch(html, /rights reserved|Hak cipta dilindungi/);

    // social column absent (all values placeholder)
    assert.doesNotMatch(html, /instagram|linkedin|threads|github/);
  }
});

test("Footer uses motion element for entrance animation", () => {
  const html = renderToStaticMarkup(
    <>
      <PortfolioBand locale="en" />
      <Footer locale="en" />
    </>,
  );

  // framer-motion merender motion elemen dengan state awal opacity:0
  assert.ok(
    html.includes('style="opacity:0;transform:translateY(20px)"'),
    "Footer harus menggunakan motion elemen dengan state awal",
  );

  assert.match(html, /page-container/);
  assert.match(html, /font-display/);
});
