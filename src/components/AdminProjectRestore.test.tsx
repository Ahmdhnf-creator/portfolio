import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";

import { ToastProvider } from "@/components/ui";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import { AdminProjectRestore } from "./AdminProjectRestore";

test("rendered restore form id + en + explicit Draft default + Published option + no Archived/Deleted + keyboard + responsive", () => {
  for (const messages of [en, id]) {
    const html = renderToStaticMarkup(
      <AppRouterContext.Provider value={{ refresh() {} } as never}>
        <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
          <AdminProjectRestore
            projectId="project-id"
            labels={{
              restore: messages.adminArchive.restore,
              restoreStatus: messages.adminArchive.restoreStatus,
              statuses: {
                Draft: messages.adminProjects.statuses.Draft,
                Published: messages.adminProjects.statuses.Published,
              },
            }}
            feedback={messages.adminFeedback}
            action={async () => ({ ok: true })}
          />
        </ToastProvider>
      </AppRouterContext.Provider>,
    );

    assert.match(html, /<select/);
    assert.match(html, /name="status"/);
    assert.ok(
      html.includes(`aria-label="${messages.adminArchive.restoreStatus}"`),
    );
    assert.ok(html.includes(messages.adminArchive.restore));
    assert.match(html, /type="submit"/);
    assert.match(html, /value="Draft"[^>]*selected|selected[^>]*value="Draft"/);
    assert.match(html, /value="Published"/);
    assert.doesNotMatch(html, /value="Archived"/);
    assert.doesNotMatch(html, /Deleted/i);
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.match(html, /sm:w-auto|sm:flex-row/);
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
  }
});
