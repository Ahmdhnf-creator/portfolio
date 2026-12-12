import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";

import { ToastProvider } from "@/components/ui";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import {
  CreateProjectForm,
  subCategoriesForCategory,
} from "./CreateProjectForm";

const categories = [
  {
    id: "category-id",
    name: "Category name",
    subCategories: [
      {
        id: "sub-category-id",
        name: "SubCategory name",
        categoryId: "category-id",
      },
      {
        id: "other-sub",
        name: "Other SubCategory",
        categoryId: "other-category",
      },
    ],
  },
  { id: "other-category", name: "Other Category", subCategories: [] },
];

function rendered(messages: typeof en | typeof id = en): string {
  return renderToStaticMarkup(
    <AppRouterContext.Provider value={{ refresh() {} } as never}>
      <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
        <CreateProjectForm
          categories={categories}
          labels={messages.adminCreateProject}
          feedback={messages.adminFeedback}
          action={async () => ({ ok: true })}
        />
      </ToastProvider>
    </AppRouterContext.Provider>,
  );
}

test("rendered Create Project id+en + required + status + Featured + dynamic + a11y + keyboard + responsive + no extra", () => {
  for (const messages of [en, id]) {
    const html = rendered(messages);
    const labels = messages.adminCreateProject;

    assert.match(html, /aria-labelledby="admin-create-project-title"/);
    assert.match(html, /id="admin-create-project-title"/);
    assert.match(html, /noValidate/);
    assert.match(html, new RegExp(labels.title));
    assert.match(html, /name="title"/);
    assert.match(html, /name="categoryId"/);
    assert.match(html, /name="subCategoryId"/);
    assert.match(html, /name="thumbnail"/);
    assert.match(html, /name="description"/);
    assert.match(html, /name="status"/);
    assert.match(html, /name="featured"/);
    assert.match(html, /type="file"/);
    assert.match(
      html,
      /accept="[^"]*image\/jpeg[^"]*image\/png[^"]*image\/webp/,
    );
    assert.match(html, /\.jpg/);
    assert.match(html, /\.jpeg/);
    assert.match(html, /\.png/);
    assert.match(html, /\.webp/);
    assert.doesNotMatch(html, /multiple/);
    assert.match(html, /aria-required="true"/);
    assert.match(html, /aria-invalid="false"/);
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.match(html, /sm:flex-row/);
    assert.match(html, /lg:grid-cols-2/);
    assert.match(html, /Category name/);
    assert.match(html, /Other Category/);
    assert.ok(html.includes(labels.statuses.Draft));
    assert.ok(html.includes(labels.statuses.Published));
    assert.ok(html.includes(labels.statuses.Archived));
    assert.ok(html.includes(labels.featured));
    assert.match(html, /type="submit"/);
    assert.doesNotMatch(
      html,
      /name="(year|tools|liveUrl|liveURL|github|projectUrl|subCategoryIdRequired)"/i,
    );
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
    assert.doesNotMatch(html, /Deleted/i);
  }
});

test("subCategoriesForCategory only returns matching rendered SubCategory + Category id", () => {
  assert.deepEqual(
    subCategoriesForCategory(categories, "category-id").map((item) => item.id),
    ["sub-category-id"],
  );
  assert.deepEqual(subCategoriesForCategory(categories, ""), []);
  assert.deepEqual(subCategoriesForCategory(categories, "[...]"), []);
  assert.deepEqual(subCategoriesForCategory(categories, "missing"), []);
});
