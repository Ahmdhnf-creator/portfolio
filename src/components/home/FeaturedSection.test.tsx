import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

import en from "@/i18n/messages/en.json";
import type { PublishedProject } from "@/lib/repositories/project-repository";

const { FeaturedSection } = await import("./FeaturedSection");

function fixture(id: string, title: string): PublishedProject {
  return {
    id,
    title,
    categoryId: "category-id",
    subCategoryId: null,
    thumbnail:
      "https://example.supabase.co/storage/v1/object/public/admin-photos/projects/admin-db-id/abc.png",
    description: "Project description",
    status: "Published",
    featured: true,
    createdAt: new Date("2026-12-12T00:00:00.000Z"),
    updatedAt: new Date("2026-12-12T01:00:00.000Z"),
    category: {
      id: "category-id",
      name: "Category",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    subCategory: null,
  } as PublishedProject;
}

const labels = {
  label: en.home.featured.label,
  heading: en.home.featured.heading,
  cta: en.home.featured.cta,
  featuredLabel: en.home.featuredWorks.featuredLabel,
  closeLabel: en.works.modal.close,
};

test("FeaturedSection renders projects, heading, label, CTA to /en/works, 2-col grid not 3", () => {
  const html = renderToStaticMarkup(
    <FeaturedSection
      locale="en"
      projects={[
        fixture("p1", "First Project"),
        fixture("p2", "Second Project"),
      ]}
      labels={labels}
    />,
  );

  assert.ok(html.includes("First Project"));
  assert.ok(html.includes("Second Project"));
  assert.ok(html.includes("INSIDE THE PROCESS BEHIND MY BEST WORK"));
  assert.ok(html.includes("FEATURED WORK"));
  assert.match(html, /href="\/en\/works"/);
  assert.ok(html.includes("MORE FEATURED WORK"));
  assert.match(html, /sm:grid-cols-2/);
  assert.doesNotMatch(html, /lg:grid-cols-3/);
  assert.match(html, /id="works"/);
  assert.match(html, /font-display/);
});

test("FeaturedSection with empty projects renders heading + CTA only, no cards", () => {
  const html = renderToStaticMarkup(
    <FeaturedSection locale="en" projects={[]} labels={labels} />,
  );

  assert.ok(html.includes("INSIDE THE PROCESS BEHIND MY BEST WORK"));
  assert.match(html, /href="\/en\/works"/);
  const liCount = html.match(/<li[ >]/g) ?? [];
  assert.equal(liCount.length, 0);
});

test("FeaturedSection uses motion elements for staggered entrance", () => {
  const html = renderToStaticMarkup(
    <FeaturedSection
      locale="en"
      projects={[
        fixture("p1", "First Project"),
        fixture("p2", "Second Project"),
      ]}
      labels={labels}
    />,
  );

  // framer-motion merender motion elemen dengan state awal opacity:0
  assert.ok(
    html.includes('style="opacity:0;transform:translateY(20px)"'),
    "FeaturedSection harus menggunakan motion elemen dengan state awal",
  );

  assert.match(html, /id="works"/);
});
