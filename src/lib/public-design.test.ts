import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { existsSync, statSync } from "node:fs";

function read(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

function exists(path: string): boolean {
  try {
    return existsSync(new URL(path, import.meta.url));
  } catch {
    return false;
  }
}

function size(path: string): number {
  try {
    return statSync(new URL(path, import.meta.url)).size;
  } catch {
    return -1;
  }
}

test("layout.tsx loads Big_Shoulders and Poppins fonts with variables on html", () => {
  const layout = read("../app/[lang]/layout.tsx");

  assert.match(layout, /Big_Shoulders/);
  assert.match(layout, /Poppins/);
  assert.match(layout, /--font-big-shoulders/);
  assert.match(layout, /--font-poppins/);
  // both variables applied on <html via template literal interpolation
  assert.match(layout, /bigShoulders\.variable/);
  assert.match(layout, /poppins\.variable/);
});

test("globals.css defines font-display, font-body, .public-site, @utility page-grid with dashed grid", () => {
  const css = read("../app/globals.css");

  assert.match(css, /--font-display:\s*var\(--font-big-shoulders\)/);
  assert.match(css, /--font-body:\s*var\(--font-poppins\)/);
  assert.match(css, /\.public-site\s*\{/);
  assert.match(css, /@utility\s+page-grid/);
  assert.match(css, /data:image\/svg\+xml/);
  assert.match(css, /background-size:\s*22rem\s+22rem/);
  assert.match(css, /%23e5e5e5/);
  // base body rule still uses Geist (var(--font-sans))
  assert.match(css, /@layer\s+base\s*\{[^}]*font-family:\s*var\(--font-sans\)/);
});

test("public site wrapper isolates negative-z decorations", () => {
  const css = readFileSync(
    new URL("../app/globals.css", import.meta.url),
    "utf8",
  );
  const block = css.match(/\.public-site\s*\{([^}]*)\}/)?.[1];
  assert.ok(block, ".public-site rule not found");
  assert.match(block, /isolation:\s*isolate/);
});

test("AdminLayout.tsx does not contain public-site, font-display, or page-grid", () => {
  const adminLayout = read("../components/AdminLayout.tsx");

  assert.doesNotMatch(adminLayout, /public-site/);
  assert.doesNotMatch(adminLayout, /font-display/);
  assert.doesNotMatch(adminLayout, /page-grid/);
});

test("design assets exist and are under 400KB each", () => {
  const assets = [
    "../../public/design/hero-portrait.webp",
    "../../public/design/about-portrait.webp",
    "../../public/design/footer-portrait-2.webp",
    "../../public/design/tools/figma.png",
    "../../public/design/tools/inkscape.png",
    "../../public/design/tools/canva.png",
    "../../public/design/tools/html.png",
    "../../public/design/tools/css.png",
    "../../public/design/tools/javascript.png",
    "../../public/design/arrow.png",
    "../../public/design/assethiasan/canva.webp",
    "../../public/design/assethiasan/css.webp",
    "../../public/design/assethiasan/figma.webp",
    "../../public/design/assethiasan/html.webp",
    "../../public/design/assethiasan/inkscape.webp",
    "../../public/design/assethiasan/javascript.webp",
  ];

  for (const asset of assets) {
    assert.ok(exists(asset), `Missing asset: ${asset}`);
    const s = size(asset);
    assert.ok(s > 0, `Asset empty or missing: ${asset}`);
    assert.ok(s < 400_000, `Asset too large (${s} bytes): ${asset}`);
  }
});
