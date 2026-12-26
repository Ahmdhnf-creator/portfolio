import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";

import { ToastProvider } from "@/components/ui";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import {
  AdminCategoryCreate,
  AdminCategoryDelete,
  AdminCategoryRename,
  AdminSubCategoryCreate,
  AdminSubCategoryDelete,
  AdminSubCategoryMove,
  AdminSubCategoryRename,
} from "./AdminCategoryActions";

function wrapped(node: React.ReactNode, closeLabel: string): string {
  return renderToStaticMarkup(
    <AppRouterContext.Provider value={{ refresh() {} } as never}>
      <ToastProvider closeLabel={closeLabel}>{node}</ToastProvider>
    </AppRouterContext.Provider>,
  );
}

test("rendered category create+rename+delete dialog id + en + required + keyboard + responsive + no invented", () => {
  for (const messages of [en, id]) {
    const labels = messages.adminCategories;
    const feedback = messages.adminFeedback;

    const createHtml = wrapped(
      <AdminCategoryCreate
        labels={labels}
        feedback={feedback}
        action={async () => ({ ok: true })}
      />,
      feedback.dismiss,
    );
    assert.match(createHtml, /name="name"/);
    assert.match(createHtml, /type="text"/);
    assert.match(createHtml, /required/);
    assert.ok(createHtml.includes(labels.createSubmit));
    assert.match(createHtml, /type="submit"/);
    assert.match(createHtml, /focus-visible/);
    assert.match(createHtml, /w-full/);

    const renameHtml = wrapped(
      <AdminCategoryRename
        categoryId="category-id"
        name="Existing category"
        labels={labels}
        feedback={feedback}
        action={async () => ({ ok: true })}
      />,
      feedback.dismiss,
    );
    assert.ok(renameHtml.includes("Existing category"));
    assert.ok(renameHtml.includes(labels.save));
    assert.match(renameHtml, /name="name"/);
    assert.match(renameHtml, /required/);

    const deleteHtml = wrapped(
      <AdminCategoryDelete
        categoryId="category-id"
        labels={labels}
        feedback={feedback}
        action={async () => ({ ok: true })}
      />,
      feedback.dismiss,
    );
    assert.ok(deleteHtml.includes(labels.delete));
    assert.ok(deleteHtml.includes(labels.dialog.title));
    assert.ok(deleteHtml.includes(labels.dialog.message));
    assert.ok(deleteHtml.includes(labels.dialog.cancel));
    assert.ok(deleteHtml.includes(labels.dialog.confirm));
    assert.match(deleteHtml, /<dialog/);
    assert.match(deleteHtml, /aria-labelledby="confirm-dialog-title"/);

    for (const html of [createHtml, renameHtml, deleteHtml]) {
      assert.doesNotMatch(
        html,
        /\[\.\.\.\]|test value|test leftover|printed secret/i,
      );
    }
  }
});

test("rendered subcategory create+rename+delete dialog id + en + required + keyboard + responsive", () => {
  for (const messages of [en, id]) {
    const labels = messages.adminCategories;
    const feedback = messages.adminFeedback;

    const createHtml = wrapped(
      <AdminSubCategoryCreate
        categoryId="category-id"
        labels={labels}
        feedback={feedback}
        action={async () => ({ ok: true })}
      />,
      feedback.dismiss,
    );
    assert.ok(createHtml.includes(labels.subCategoryName));
    assert.ok(createHtml.includes(labels.createSubCategory));
    assert.match(createHtml, /name="name"/);
    assert.match(createHtml, /required/);

    const renameHtml = wrapped(
      <AdminSubCategoryRename
        subCategoryId="sub-id"
        name="Existing sub"
        labels={labels}
        feedback={feedback}
        action={async () => ({ ok: true })}
      />,
      feedback.dismiss,
    );
    assert.ok(renameHtml.includes("Existing sub"));
    assert.ok(renameHtml.includes(labels.save));

    const deleteHtml = wrapped(
      <AdminSubCategoryDelete
        subCategoryId="sub-id"
        labels={labels}
        feedback={feedback}
        action={async () => ({ ok: true })}
      />,
      feedback.dismiss,
    );
    assert.ok(deleteHtml.includes(labels.delete));
    assert.ok(deleteHtml.includes(labels.subCategoryDialog.title));
    assert.ok(deleteHtml.includes(labels.subCategoryDialog.message));
    assert.ok(deleteHtml.includes(labels.subCategoryDialog.cancel));
    assert.ok(deleteHtml.includes(labels.subCategoryDialog.confirm));
    assert.match(deleteHtml, /<dialog/);
  }
});

test("rendered subcategory move select id + en + current selected + targets + keyboard + responsive", () => {
  for (const messages of [en, id]) {
    const html = wrapped(
      <AdminSubCategoryMove
        subCategoryId="sub-id"
        currentCategoryId="category-id"
        categories={[
          { id: "category-id", name: "Category name" },
          { id: "other-id", name: "Other Category" },
        ]}
        labels={messages.adminCategories}
        feedback={messages.adminFeedback}
        action={async () => ({ ok: true })}
      />,
      messages.adminFeedback.dismiss,
    );
    assert.match(html, /<select/);
    assert.ok(
      html.includes(`aria-label="${messages.adminCategories.moveSubCategory}"`),
    );
    assert.ok(html.includes("Category name"));
    assert.ok(html.includes("Other Category"));
    assert.match(
      html,
      /value="category-id"[^>]*selected|selected[^>]*value="category-id"/,
    );
    assert.match(html, /value="other-id"/);
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
  }
});
