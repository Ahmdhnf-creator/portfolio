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
    assert.match(html, /footer-portrait\.webp/);
    assert.match(html, /aria-hidden/);

    // social column absent (all values placeholder)
    assert.doesNotMatch(html, /instagram|linkedin|threads|github/);
  }
});
