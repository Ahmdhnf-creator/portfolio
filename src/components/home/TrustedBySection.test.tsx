import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import en from "@/i18n/messages/en.json";

const { TrustedBySection } = await import("./TrustedBySection");

test("TrustedBySection renders id=experience, label, heading, 4 cards, 2-col grid", () => {
  const html = renderToStaticMarkup(
    <TrustedBySection labels={en.home.trusted} />,
  );

  assert.match(html, /id="experience"/);
  assert.ok(html.includes("TRUSTED BY"));
  assert.ok(html.includes("VARIOUS INSTITUTIONS AND EVENT"));

  assert.ok(html.includes("Laista"));
  assert.ok(html.includes("merchandise to life."));
  assert.ok(html.includes("Islamic Boarding School"));
  assert.ok(html.includes("educational institution."));
  assert.ok(html.includes("Mufqu"));
  assert.ok(html.includes("for Mufqu."));
  assert.ok(html.includes("Lucta"));
  assert.ok(html.includes("product design."));

  assert.match(html, /sm:grid-cols-2/);
  assert.match(html, /font-display/);
});

test("TrustedBySection uses motion element for entrance animation", () => {
  const html = renderToStaticMarkup(
    <TrustedBySection labels={en.home.trusted} />,
  );

  assert.ok(
    html.includes('style="opacity:0;transform:translateY(20px)"'),
    "TrustedBySection harus menggunakan motion elemen dengan state awal",
  );

  assert.match(html, /id="experience"/);
});
