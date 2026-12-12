import assert from "node:assert/strict";
import test from "node:test";

import {
  WORKS_CATEGORY_ORDER,
  matchWorksCategories,
  selectWorksCategory,
} from "./works-categories";

const tree = [
  { id: "ui-1", name: "UI Design" },
  { id: "web-1", name: "web development" },
  { id: "gd-1", name: "Desain Grafis" },
  { id: "other", name: "Photography" },
];

test("matchWorksCategories matches en/id aliases case-insensitively, order graphic/web/ui", () => {
  assert.deepEqual(WORKS_CATEGORY_ORDER, [
    "graphicDesign",
    "webDevelopment",
    "uiDesign",
  ]);
  const matched = matchWorksCategories(tree);
  assert.equal(matched.graphicDesign?.id, "gd-1");
  assert.equal(matched.webDevelopment?.id, "web-1");
  assert.equal(matched.uiDesign?.id, "ui-1");

  const enTree = [
    { id: "g2", name: " Graphic  Design " },
    { id: "u2", name: "UI/UX Design" },
  ];
  const matchedEn = matchWorksCategories(enTree);
  assert.equal(matchedEn.graphicDesign?.id, "g2");
  assert.equal(matchedEn.uiDesign?.id, "u2");
  assert.equal(matchedEn.webDevelopment, undefined);
});

test("selectWorksCategory: requested id wins; unknown/absent falls back to first matched in order; none matched → graphicDesign", () => {
  const matched = matchWorksCategories(tree);
  assert.equal(selectWorksCategory(matched, "web-1"), "webDevelopment");
  assert.equal(selectWorksCategory(matched, "ui-1"), "uiDesign");
  assert.equal(selectWorksCategory(matched, undefined), "graphicDesign");
  assert.equal(selectWorksCategory(matched, "missing-id"), "graphicDesign");
  assert.equal(selectWorksCategory(matched, "[...]"), "graphicDesign");

  const onlyUi = matchWorksCategories([{ id: "u9", name: "UI Design" }]);
  assert.equal(selectWorksCategory(onlyUi, undefined), "uiDesign");

  const none = matchWorksCategories([{ id: "x", name: "Photography" }]);
  assert.equal(selectWorksCategory(none, undefined), "graphicDesign");
  assert.equal(selectWorksCategory(none, "x"), "graphicDesign");
});
