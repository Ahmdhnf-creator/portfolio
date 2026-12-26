import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { mock } from "bun:test";

mock.module("next/navigation", () => ({
  usePathname: () => "/en/works",
  useRouter: () => ({ push() {}, refresh() {} }),
}));

const { Navbar } = await import("./Navbar");

test("responsive navbar: desktop inline md:flex hidden mobile, hamburger md:hidden, full-bleed 10.25vw (design baru)", () => {
  const html = renderToStaticMarkup(<Navbar locale="en" />);

  assert.match(html, /md:px-\[10\.25vw\]/);
  assert.match(html, /sticky/);
  assert.match(html, /hidden[^"]*md:flex/); // desktop links hidden on mobile
  assert.match(html, /md:hidden/); // hamburger + panel container
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /aria-label="[^"]+"/);
  assert.match(html, /focus-visible/);
  // Anchor hrefs (Task 2 redesign): sections on home page
  assert.match(html, /href="\/en#about"/);
  assert.match(html, /href="\/en#works"/);
  assert.match(html, /href="\/en#contact"/);
  // Get In Touch also points to #contact — href appears twice (Contact + Get In Touch)
  const contactHrefs = html.match(/href="\/en#contact"/g) ?? [];
  assert.ok(
    contactHrefs.length >= 2,
    `expected >=2 /en#contact hrefs, got ${contactHrefs.length}`,
  );
  assert.ok(html.includes("Get In Touch"));
  // NO route links to /about or /contact pages
  assert.doesNotMatch(html, /href="\/en\/about"/);
  assert.doesNotMatch(html, /href="\/en\/contact"/);
  // 095: skip link is first focusable, visually hidden until focus.
  assert.match(html, /href="#main-content"/);
  assert.match(html, /sr-only[^"]*focus:not-sr-only/);
  assert.ok(html.includes("Skip to content"));
  // CV removed from navbar (design-absolute); no broken download link.
  assert.doesNotMatch(html, /href="\[\.\.\.\]"/);
  assert.doesNotMatch(html, /Download CV/);
});

test("responsive navbar id locale renders id prefix anchor links", () => {
  const html = renderToStaticMarkup(<Navbar locale="id" />);
  assert.match(html, /href="\/id#about"/);
  assert.match(html, /href="\/id#contact"/);
  assert.doesNotMatch(html, /href="\/id\/about"/);
  assert.doesNotMatch(html, /href="\/id\/contact"/);
});

test("Navbar renders motion-enabled nav links without crash", () => {
  const html = renderToStaticMarkup(<Navbar locale="en" />);

  // komponen render dengan framer-motion motion elemen (tanpa crash)
  assert.match(html, /href="\/en#about"/);
  assert.match(html, /href="\/en#works"/);
  assert.match(html, /href="\/en#contact"/);
  assert.ok(html.includes("Get In Touch"));
});
