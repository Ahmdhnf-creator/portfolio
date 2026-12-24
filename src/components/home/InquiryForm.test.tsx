import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { mock } from "bun:test";

// Real server action is imported (SSR never invokes it) — only
// "server-only" is stubbed, following AdminLanguageSwitch.test pattern.
// Mocking the actions module here would leak through Bun's shared mock
// registry and break actions.test.ts when run in the full suite.
mock.module("server-only", () => ({}));

import en from "@/i18n/messages/en.json";

const { InquiryForm, runInquirySubmit } = await import("./InquiryForm");

test("InquiryForm renders fields, selects, honeypot, aria-live status", () => {
  const html = renderToStaticMarkup(
    <InquiryForm labels={en.home.contact} locale="en" />,
  );

  assert.match(html, /FULL NAME/);
  assert.ok(html.includes('placeholder="Your Name"'));
  assert.match(html, /EMAIL ADDRESS/);
  assert.ok(html.includes('placeholder="Your Email"'));
  assert.match(html, /TELL ME ABOUT YOUR PROJECT/);
  assert.ok(html.includes("Requirments"));
  assert.ok(html.includes("SEND INQUIRY"));
  assert.match(html, /type="submit"/);
  assert.match(html, /name="website"/);
  assert.match(html, /PROJECT TYPE/);
  assert.match(html, /name="projectType"/);
  assert.equal((html.match(/<select/g) ?? []).length, 1);
  assert.match(html, /aria-live="polite"/);
  assert.doesNotMatch(html, /\[\.\.\.\]/);
  assert.match(html, /text-red-600/);
  assert.match(html, /sm:grid-cols-2/);
  const labelCount = html.match(/<label for=/g) ?? [];
  assert.ok(
    labelCount.length >= 4,
    `expected >=4 associated labels, got ${labelCount.length}`,
  );
});

test("runInquirySubmit returns false (not throw) when transport fails", async () => {
  const formData = new FormData();
  const result = await runInquirySubmit(formData, async () => {
    throw new Error("network down");
  });

  assert.equal(result, false);
});

test("runInquirySubmit passes through ok true/false from submit", async () => {
  const formData = new FormData();

  assert.equal(
    await runInquirySubmit(formData, async () => ({ ok: true })),
    true,
  );
  assert.equal(
    await runInquirySubmit(formData, async () => ({ ok: false })),
    false,
  );
});

test("InquiryForm uses motion element for entrance animation", () => {
  const html = renderToStaticMarkup(
    <InquiryForm labels={en.home.contact} locale="en" />,
  );

  // framer-motion merender motion elemen dengan state awal opacity:0
  assert.ok(
    html.includes('style="opacity:0;transform:translateY(20px)"'),
    "InquiryForm harus menggunakan motion elemen dengan state awal",
  );

  assert.match(html, /SEND INQUIRY/);
  assert.match(html, /type="submit"/);
});
