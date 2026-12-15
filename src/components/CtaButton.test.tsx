import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { mock } from "bun:test";

mock.module("next/link", () => ({
  default: function Link({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  }) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  },
}));

const { CtaButton } = await import("./CtaButton");

test("CtaButton href variant renders Link with correct classes and arrow", () => {
  const html = renderToStaticMarkup(
    <CtaButton href="/en#contact">CONTACT ME</CtaButton>,
  );

  assert.match(html, /href="\/en#contact"/);
  assert.match(html, /bg-ink/);
  assert.match(html, /rounded-full/);
  assert.match(html, /aria-hidden/);
  assert.match(html, /focus-visible/);
  assert.ok(html.includes("CONTACT ME"));
});

test("CtaButton button variant renders button element without anchor", () => {
  const html = renderToStaticMarkup(
    <CtaButton type="submit">SEND INQUIRY</CtaButton>,
  );

  assert.match(html, /type="submit"/);
  assert.doesNotMatch(html, /<a /);
});

test("CtaButton contains inner circle with white background and ink text", () => {
  const html = renderToStaticMarkup(
    <CtaButton href="/en#contact">CONTACT ME</CtaButton>,
  );

  assert.match(html, /bg-white text-ink/);
});
