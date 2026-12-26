import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { ProjectModal } from "./ProjectModal";

const project = {
  id: "project-id",
  title: "Project title",
  categoryId: "category-id",
  subCategoryId: null,
  thumbnail:
    "https://example.supabase.co/storage/v1/object/public/admin-photos/projects/admin-db-id/abc.png",
  description: "Project description",
  status: "Published" as const,
  featured: false,
  createdAt: new Date("2026-12-12T00:00:00.000Z"),
  updatedAt: new Date("2026-12-12T01:00:00.000Z"),
  category: { id: "category-id", name: "Category" },
  subCategory: null,
};

test("rendered modal image uses next/image optimized + sizes + quality + no-crop + original ratio attrs, hidden when closed", () => {
  const openHtml = renderToStaticMarkup(
    <ProjectModal
      project={project}
      open={true}
      onClose={() => {}}
      closeLabel="Close"
    />,
  );

  assert.match(openHtml, /\/_next\/image\?url=/);
  assert.match(openHtml, /srcSet=/);
  assert.match(openHtml, /sizes="\(max-width: 768px\) 100vw, 800px"/);
  assert.match(openHtml, /q=75/);
  assert.match(openHtml, /object-contain/);
  // 099: modal shows name, category, description.
  assert.ok(openHtml.includes("Project title"));
  assert.ok(openHtml.includes("Category"));
  assert.ok(openHtml.includes("Project description"));
  assert.match(openHtml, /width="1600"|width='1600'|width="1200"/);
  // 094: dialog fits small screens (min(48rem, 100vw-2rem)), scrolls vertically.
  assert.match(openHtml, /w-\[min\(48rem,calc\(100vw-2rem\)\)\]/);
  assert.match(openHtml, /max-h-\[calc\(100vh-2rem\)\]/);
  assert.match(openHtml, /overflow-y-auto/);
  assert.doesNotMatch(
    openHtml,
    /<img[^>]*src="https:\/\/example\.supabase\.co\/storage\/v1\/object\/public\/admin-photos\//,
  );

  const closedHtml = renderToStaticMarkup(
    <ProjectModal
      project={project}
      open={false}
      onClose={() => {}}
      closeLabel="Close"
    />,
  );
  assert.doesNotMatch(closedHtml, /\/_next\/image\?url=/);
});
