import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { Footer } from "./Footer";

test("responsive footer: page-container + flex-col mobile → md:flex-row desktop (094)", () => {
  for (const locale of ["en", "id"] as const) {
    const html = renderToStaticMarkup(<Footer locale={locale} />);
    assert.match(html, /page-container/);
    assert.match(html, /flex-col/);
    assert.match(html, /md:flex-row/);
    assert.match(html, /md:justify-between/);
    assert.match(html, /max-w-xl/); // tagline wraps, no overflow
    assert.match(html, /focus-visible/);
    assert.match(html, new RegExp(`href="/${locale}/works"`));
  }
});
