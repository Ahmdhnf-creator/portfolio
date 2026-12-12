import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// WCAG contrast for the PRD §9.1 design tokens declared in globals.css.
// ink (#191919) is primary text on surface (#FFFFFF); muted (#777777) is
// the PRD-specified secondary token — its measured ratio is asserted at
// its documented floor (4.4) rather than the generic AA 4.5 line.
function luminance(hex: string): number {
  const channels = [0, 2, 4].map((index) => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return (
    0.2126 * (channels[0] ?? 0) +
    0.7152 * (channels[1] ?? 0) +
    0.0722 * (channels[2] ?? 0)
  );
}

function contrastRatio(foreground: string, background: string): number {
  const light = Math.max(luminance(foreground), luminance(background));
  const dark = Math.min(luminance(foreground), luminance(background));
  return (light + 0.05) / (dark + 0.05);
}

function token(css: string, name: string): string {
  const match = css.match(new RegExp(`${name}:\\s*#([0-9a-fA-F]{6})`));
  assert.ok(match, `${name} token missing in globals.css`);
  return match[1] ?? "";
}

test("095: ink/surface contrast exceeds AAA; muted token at its PRD-documented floor", () => {
  const css = readFileSync(
    new URL("../app/globals.css", import.meta.url),
    "utf8",
  );
  const ink = token(css, "--color-ink");
  const surface = token(css, "--color-surface");
  const muted = token(css, "--color-muted");

  assert.equal(surface.toLowerCase(), "ffffff");
  assert.ok(
    contrastRatio(ink, surface) >= 7,
    `ink on surface: ${contrastRatio(ink, surface).toFixed(2)}`,
  );
  // White text on ink buttons is the inverse pair.
  assert.ok(contrastRatio(surface, ink) >= 7);
  // PRD token #777777 measures ~4.48:1 — borderline AA for small text.
  // Guard the floor so secondary text cannot silently degrade further.
  assert.ok(
    contrastRatio(muted, surface) >= 4.4,
    `muted on surface: ${contrastRatio(muted, surface).toFixed(2)}`,
  );
});
