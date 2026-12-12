import test from "node:test";
import assert from "node:assert/strict";

import { adminPageMetadata, createPageMetadata, metaText } from "./metadata";

// Baseline unit test (task 033 + task 031 `createPageMetadata`); no mocks;
// real pure production code; assertions intact. Lebih banyak test siap
// untuk task testing nanti. Bun test / Node test kompatibel melalui
// `node:test`, tapi `bun test` jalur project.
test("createPageMetadata returns id+en-ready canonical + hreflang + OG + twitter without inventing share image", () => {
  const meta = createPageMetadata({
    locale: "id",
    title: "Judul",
    description: "Deskripsi",
    path: "/id/about",
  });

  assert.equal(meta.title, "Judul");
  assert.equal(meta.description, "Deskripsi");
  assert.equal(meta.alternates?.canonical, "/id/about");

  const languages = meta.alternates?.languages;
  assert.equal(languages?.id, "/id/about");
  assert.equal(languages?.en, "/en/about");
  assert.equal(languages?.["x-default"], "/en/about");

  const openGraph = meta.openGraph;
  assert.ok(openGraph);
  assert.ok("type" in openGraph); // narrow Next.js OpenGraph union
  assert.equal(openGraph.type, "website");
  assert.equal(openGraph.title, "Judul");
  assert.equal(openGraph.description, "Deskripsi");
  assert.equal(openGraph.url, "/id/about");
  assert.equal(openGraph.locale, "id_ID");
  assert.equal(openGraph.alternateLocale, "en_US");
  assert.equal(openGraph.siteName, "Hanif Abqari");
  assert.equal(openGraph.images, undefined); // `[...]` omitted, no fake image

  const twitter = meta.twitter;
  assert.ok(twitter);
  assert.ok("card" in twitter); // narrow Next.js Twitter union
  assert.equal(twitter.card, "summary");
  assert.equal(twitter.title, "Judul");
  assert.equal(twitter.description, "Deskripsi");
  assert.equal(twitter.images, undefined);
});

test("097: placeholder title/description never leak into metadata; fallback is site name", () => {
  for (const placeholder of [
    "[...]",
    "[Portfolio Title]",
    "[Short portfolio description]",
    "",
    "   ",
  ]) {
    assert.equal(metaText(placeholder, "Hanif Abqari"), "Hanif Abqari");
  }
  assert.equal(metaText("Real title", "Hanif Abqari"), "Real title");
  assert.equal(metaText(undefined, "Hanif Abqari"), "Hanif Abqari");

  const meta = createPageMetadata({
    locale: "en",
    title: "[Portfolio Title]",
    description: "[...]",
    path: "/en",
  });
  assert.equal(meta.title, "Hanif Abqari");
  assert.equal(meta.description, "Hanif Abqari");
  const openGraph = meta.openGraph;
  assert.ok(openGraph);
  assert.ok("title" in openGraph);
  assert.equal(openGraph.title, "Hanif Abqari");
  assert.equal(openGraph.description, "Hanif Abqari");
});

test("097: adminPageMetadata is title-only + noindex (no canonical/OG for admin)", () => {
  const meta = adminPageMetadata("Projects");
  assert.equal(meta.title, "Projects");
  assert.deepEqual(meta.robots, { index: false, follow: false });
  assert.equal(meta.openGraph, undefined);
  assert.equal(meta.alternates, undefined);

  const fallback = adminPageMetadata("[...]");
  assert.equal(fallback.title, "Hanif Abqari");
});
