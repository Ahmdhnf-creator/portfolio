import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { mock } from "bun:test";

mock.module("next/navigation", () => ({
  usePathname: () => "/en/admin",
}));

const { LanguageSwitch } = await import("./LanguageSwitch");

test("language switch renders id + en + current + keyboard + optional persistence", () => {
  const html = renderToStaticMarkup(
    <LanguageSwitch locale="en" onSelect={() => {}} />,
  );

  assert.match(html, /role="group"/);
  assert.match(html, /aria-label="Language"/);
  assert.match(html, /hrefLang="id"/);
  assert.match(html, /hrefLang="en"/);
  assert.match(html, /lang="id"/);
  assert.match(html, /lang="en"/);
  assert.match(html, /href="\/id\/admin"/);
  assert.match(html, /href="\/en\/admin"/);
  assert.match(html, /aria-current="true"/);
  assert.match(html, /focus-visible/);
});
