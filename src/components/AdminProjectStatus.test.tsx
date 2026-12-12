import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";

import { ToastProvider } from "@/components/ui";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import { AdminProjectStatus } from "./AdminProjectStatus";

test("rendered status select id + en + Draft/Published/Archived + selected + keyboard + responsive + no Deleted", () => {
  for (const [messages, current, selectedLabel] of [
    [id, "Draft", id.adminProjects.statuses.Draft],
    [en, "Published", en.adminProjects.statuses.Published],
    [en, "Archived", en.adminProjects.statuses.Archived],
  ] as const) {
    const html = renderToStaticMarkup(
      <AppRouterContext.Provider value={{ refresh() {} } as never}>
        <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
          <AdminProjectStatus
            projectId="project-id"
            status={current}
            labels={{
              changeStatus: messages.adminProjects.changeStatus,
              statuses: messages.adminProjects.statuses,
            }}
            feedback={messages.adminFeedback}
            action={async () => ({ ok: true })}
          />
        </ToastProvider>
      </AppRouterContext.Provider>,
    );

    assert.match(html, /<select/);
    assert.ok(
      html.includes(`aria-label="${messages.adminProjects.changeStatus}"`),
    );
    assert.ok(html.includes(messages.adminProjects.statuses.Draft));
    assert.ok(html.includes(messages.adminProjects.statuses.Published));
    assert.ok(html.includes(messages.adminProjects.statuses.Archived));
    assert.ok(html.includes(selectedLabel));
    assert.match(html, /selected/);
    assert.match(html, /value="Draft"/);
    assert.match(html, /value="Published"/);
    assert.match(html, /value="Archived"/);
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.match(html, /sm:w-auto/);
    assert.doesNotMatch(html, /Deleted/i);
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
  }
});
