import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import en from "@/i18n/messages/en.json";

const { WorkflowSection } = await import("./WorkflowSection");

test("WorkflowSection renders tools, 4 steps, 3 decorative arrows, CTA #contact, responsive grids", () => {
  const html = renderToStaticMarkup(
    <WorkflowSection labels={en.home.workflow} />,
  );

  assert.match(html, /id="workflow"/);
  assert.ok(html.includes("TOOLS I USE :"));
  for (const tool of [
    "FIGMA",
    "INKSCAPE",
    "CANVA",
    "HTML &amp; CSS",
    "JAVASCRIPT",
    "GIT",
  ]) {
    assert.ok(html.includes(tool), `missing tool ${tool}`);
  }

  assert.ok(html.includes("DISCOVERY &amp; RESEARCH"));
  assert.ok(html.includes("technical direction."));
  assert.ok(html.includes("PLANNING &amp; DESIGN"));
  assert.ok(html.includes("and branding."));
  assert.ok(html.includes("DEVELOPMENT &amp; IMPLEMENTATION"));
  assert.ok(html.includes("functional features."));
  assert.ok(html.includes("TESTING &amp; DELIVERY"));
  assert.ok(html.includes("ready for launch."));

  const arrowImgs = html.match(/<img[^>]*arrow\.png/g) ?? [];
  assert.equal(arrowImgs.length, 3);
  assert.match(html, /alt=""/);
  assert.match(html, /aria-hidden="true"/);

  assert.match(html, /href="#contact"/);
  assert.match(html, />CONTACT<span/);
  assert.ok(html.includes("ME"));

  assert.match(html, /lg:grid-cols-4/);
  assert.match(html, /sm:grid-cols-2/);
  assert.match(html, /font-display/);

  // mobile layout: full-bleed section, 2-column header/cards, reordered bottom row, rotated arrows, compact CTA
  assert.match(html, /max-lg:mx-\[calc\(50%-50vw\)\]/);
  assert.match(html, /max-lg:px-\[4\.43vw\]/);
  assert.match(html, /max-lg:scale-x-\[0\.9\]/);
  assert.match(html, /grid-cols-\[1fr_41%\]/);
  assert.match(html, /grid-cols-2/);
  assert.match(html, /max-lg:order-3/);
  assert.match(html, /max-lg:order-4/);
  assert.match(html, /max-lg:min-h-\[49\.26vw\]/);
  assert.match(html, /max-lg:pr-\[1\.5vw\]/);
  assert.match(html, /rotate-90/);
  assert.match(html, /rotate-180/);
  assert.match(html, /max-lg:h-5/);
});

test("WorkflowSection uses motion element for entrance animation", () => {
  const html = renderToStaticMarkup(
    <WorkflowSection labels={en.home.workflow} />,
  );

  assert.ok(
    html.includes('style="opacity:0;transform:translateY(20px)"'),
    "WorkflowSection harus menggunakan motion elemen dengan state awal",
  );

  assert.match(html, /id="workflow"/);
});
