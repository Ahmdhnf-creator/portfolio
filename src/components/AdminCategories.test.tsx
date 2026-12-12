import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import { AdminCategories } from "./AdminCategories";

const categories = [
  {
    id: "category-id",
    name: "Category name",
    subCategories: [
      { id: "sub-1", name: "Sub One", categoryId: "category-id" },
      { id: "sub-2", name: "Sub Two", categoryId: "category-id" },
    ],
  },
  { id: "other-id", name: "Other Category", subCategories: [] },
];

async function renderWithActions(
  messages: typeof en | typeof id,
  items: typeof categories,
): Promise<string> {
  const { AppRouterContext } =
    await import("next/dist/shared/lib/app-router-context.shared-runtime");
  const { ToastProvider } = await import("@/components/ui");
  return renderToStaticMarkup(
    <AppRouterContext.Provider value={{ refresh() {} } as never}>
      <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
        <AdminCategories
          labels={messages.adminCategories}
          categories={items}
          feedback={messages.adminFeedback}
          createAction={async () => ({ ok: true })}
          updateAction={async () => ({ ok: true })}
          deleteAction={async () => ({ ok: true })}
          createSubCategoryAction={async () => ({ ok: true })}
          updateSubCategoryAction={async () => ({ ok: true })}
          deleteSubCategoryAction={async () => ({ ok: true })}
          moveSubCategoryAction={async () => ({ ok: true })}
        />
      </ToastProvider>
    </AppRouterContext.Provider>,
  );
}

test("rendered categories list + detail + subcategory names + CRUD forms id + en + keyboard + responsive + no search", async () => {
  for (const messages of [en, id]) {
    const html = await renderWithActions(messages, categories);
    assert.match(html, /aria-labelledby="admin-categories-title"/);
    assert.match(html, /id="admin-categories-title"/);
    assert.ok(html.includes(messages.adminCategories.title));
    assert.ok(html.includes("Category name"));
    assert.ok(html.includes("Other Category"));
    assert.ok(html.includes("Sub One"));
    assert.ok(html.includes("Sub Two"));
    assert.ok(html.includes(messages.adminCategories.subCategories));
    assert.ok(html.includes(messages.adminCategories.noSubCategories));
    assert.ok(html.includes(messages.adminCategories.createSubmit));
    assert.ok(html.includes(messages.adminCategories.save));
    assert.ok(html.includes(messages.adminCategories.delete));
    assert.ok(html.includes(messages.adminCategories.createSubCategory));
    assert.ok(html.includes(messages.adminCategories.subCategoryDialog.title));
    assert.ok(
      html.includes(`aria-label="${messages.adminCategories.moveSubCategory}"`),
    );
    assert.match(html, /value="other-id"/);
    assert.match(html, /<details/);
    assert.match(html, /<summary/);
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.match(html, /sm:flex-row/);
    assert.doesNotMatch(html, /name="search"|name="q"|name="query"/i);
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
  }
});

test("rendered categories empty + placeholder/blank/null/unavailable hidden", async () => {
  const empty = renderToStaticMarkup(
    <AdminCategories labels={en.adminCategories} categories={[]} />,
  );
  assert.ok(empty.includes(en.adminCategories.noCategories));

  const html = renderToStaticMarkup(
    <AdminCategories
      labels={en.adminCategories}
      categories={[
        { id: "c1", name: "[...]", subCategories: [] },
        { id: "c2", name: "", subCategories: [] },
        { id: "c3", name: "   ", subCategories: [] },
        { id: "c4", name: "unavailable", subCategories: [] },
        {
          id: "c5",
          name: "Kept Category",
          subCategories: [
            { id: "s1", name: "[...]", categoryId: "c5" },
            { id: "s2", name: "Kept Sub", categoryId: "c5" },
          ],
        },
      ]}
    />,
  );
  assert.ok(html.includes("Kept Category"));
  assert.ok(html.includes("Kept Sub"));
  assert.doesNotMatch(html, /\[\.\.\.\]/);
  assert.doesNotMatch(html, />unavailable</);
});
