import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CtaButton } from "./CtaButton";

test("CtaButton href variant renders motion.a with correct classes and arrow", () => {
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

test("CtaButton accepts onClick prop without crash", () => {
  let clicks = 0;
  const onClick = () => {
    clicks += 1;
  };
  const html = renderToStaticMarkup(
    <CtaButton href="/en#contact" onClick={onClick}>
      CONTACT ME
    </CtaButton>,
  );

  // komponen render tanpa crash saat onClick diterima
  assert.ok(html.includes("CONTACT ME"));
  (onClick as () => void)();
  assert.equal(clicks, 1);
});

test("CtaButton contains inner circle with white background and ink text", () => {
  const html = renderToStaticMarkup(
    <CtaButton href="/en#contact">CONTACT ME</CtaButton>,
  );

  assert.match(html, /bg-white text-ink/);
});

test("CtaButton renders motion-enabled button without crash", () => {
  const html = renderToStaticMarkup(
    <CtaButton href="/en#contact">CONTACT ME</CtaButton>,
  );

  assert.match(html, /href="\/en#contact"/);
  assert.match(html, /bg-ink/);
  assert.ok(html.includes("CONTACT ME"));
});
