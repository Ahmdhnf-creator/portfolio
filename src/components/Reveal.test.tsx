import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const { applyRevealToChildren } = await import("./Reveal");

function fakeChild(isDecoration: boolean) {
  return {
    dataset: {} as Record<string, string>,
    style: {} as Record<string, string>,
    hasAttribute(name: string) {
      return isDecoration && name === "data-decoration";
    },
  };
}

test("applyRevealToChildren skips decorations without consuming stagger delay", () => {
  const decoration = fakeChild(true);
  const first = fakeChild(false);
  const second = fakeChild(false);

  applyRevealToChildren({
    children: [decoration, first, second],
  } as unknown as Element);

  assert.equal(decoration.dataset.reveal, undefined);
  assert.equal(decoration.style.transitionDelay, undefined);

  assert.equal(first.dataset.reveal, "from-up");
  assert.equal(first.style.transitionDelay, "0ms");

  assert.equal(second.dataset.reveal, "from-right");
  assert.equal(second.style.transitionDelay, "140ms");
});

test("reveal CSS selectors never hide or animate decoration layers", () => {
  const css = readFileSync(
    new URL("../app/globals.css", import.meta.url),
    "utf8",
  );

  assert.ok(css.includes(":not([data-decoration])"));
  const targets = [
    ...css.matchAll(/\.reveal(?:\[data-revealed="true"\])? > \* > \*/g),
  ];
  assert.ok(targets.length > 0, "reveal selectors not found");
  for (const target of targets) {
    const after = css.slice((target.index ?? 0) + target[0].length);
    assert.ok(
      after.startsWith(":not([data-decoration])"),
      `selector should exclude decorations: ${target[0]}`,
    );
  }
});
