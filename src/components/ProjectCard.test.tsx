import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { ProjectCard } from "./ProjectCard";

const project = {
  id: "project-id",
  title: "Project title",
  categoryId: "category-id",
  subCategoryId: null,
  thumbnail:
    "https://example.supabase.co/storage/v1/object/public/admin-photos/projects/admin-db-id/abc.png",
  description: "Project description",
  status: "Published" as const,
  featured: true,
  createdAt: new Date("2026-12-12T00:00:00.000Z"),
  updatedAt: new Date("2026-12-12T01:00:00.000Z"),
  category: { id: "category-id", name: "Category" },
  subCategory: null,
};

test("rendered card image uses next/image optimized + responsive sizes + quality + lazy default + no-crop flexible", () => {
  const html = renderToStaticMarkup(
    <ProjectCard
      project={project}
      featuredLabel="Featured"
      closeLabel="Close"
    />,
  );

  assert.match(html, /\/_next\/image\?url=/);
  assert.match(html, /srcSet=/);
  assert.match(
    html,
    /sizes="\(min-width: 1024px\) 33vw, \(min-width: 640px\) 50vw, 100vw"/,
  );
  assert.match(html, /q=75/);
  assert.match(html, /object-contain/);
  assert.match(html, /aspect-\[4\/3\]/);
  assert.doesNotMatch(
    html,
    /<img[^>]*src="https:\/\/example\.supabase\.co\/storage\/v1\/object\/public\/admin-photos\//,
  );
  assert.doesNotMatch(html, /loading="eager"/);
});

test("ProjectCard uses motion element for entrance + hover lift", () => {
  const html = renderToStaticMarkup(
    <ProjectCard
      project={project}
      featuredLabel="Featured"
      closeLabel="Close"
    />,
  );

  // framer-motion merender motion.article dengan state awal opacity:0
  assert.ok(
    html.includes('style="opacity:0;transform:translateY(20px)"'),
    "ProjectCard harus menggunakan motion elemen dengan state awal",
  );
});
