import assert from "node:assert/strict";
import test from "node:test";

import { CV_HREF, hasCvFile } from "./cv";

test('cv href usable only for real values; `[...]`, `""`, blank, `null`, unavailable hidden (096 links valid)', () => {
  assert.equal(hasCvFile("/assets/cv/hanif-abqari-cv.pdf"), true);
  assert.equal(hasCvFile("https://example.com/cv.pdf"), true);
  assert.equal(
    hasCvFile(CV_HREF),
    CV_HREF.trim() !== "" && CV_HREF.trim() !== "[...]",
  );

  for (const value of ["[...]", "", "   ", "null", "unavailable", " NULL "]) {
    assert.equal(hasCvFile(value), false, value);
  }
  assert.equal(hasCvFile(null), false);
  assert.equal(hasCvFile(undefined), false);
});
