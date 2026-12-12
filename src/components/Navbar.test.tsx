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

test("responsive navbar: desktop inline md:flex hidden mobile, hamburger md:hidden, capsule page-container (094)", () => {
  const html = renderToStaticMarkup(<Navbar locale="en" />);

  assert.match(html, /page-container/);
  assert.match(html, /sticky/);
  assert.match(html, /hidden[^"]*md:flex/); // desktop links hidden on mobile
  assert.match(html, /md:hidden/); // hamburger + panel container
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /aria-label="[^"]+"/);
  assert.match(html, /focus-visible/);
  assert.match(html, /href="\/en\/works"/);
  // 095: skip link is first focusable, visually hidden until focus.
  assert.match(html, /href="#main-content"/);
  assert.match(html, /sr-only[^"]*focus:not-sr-only/);
  assert.ok(html.includes("Skip to content"));
  // 096: CV pending `[...]` — no broken download link rendered.
  assert.doesNotMatch(html, /href="\[\.\.\.\]"/);
  assert.doesNotMatch(html, /Download CV/);
});

test("responsive navbar id locale renders id prefix links", () => {
  const html = renderToStaticMarkup(<Navbar locale="id" />);
  assert.match(html, /href="\/id\/about"/);
  assert.match(html, /href="\/id\/contact"/);
});
