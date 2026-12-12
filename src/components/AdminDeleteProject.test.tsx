import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";

import { ToastProvider } from "@/components/ui";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import { AdminDeleteProject } from "./AdminDeleteProject";

test("rendered delete project exact dialog wording id + en + keyboard + responsive + no invented", () => {
  for (const messages of [en, id]) {
    const labels = messages.adminDeleteProject;
    const html = renderToStaticMarkup(
      <AppRouterContext.Provider value={{ refresh() {} } as never}>
        <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
          <AdminDeleteProject
            projectId="project-id"
            labels={labels}
            feedback={messages.adminFeedback}
            action={async () => ({ ok: true })}
          />
        </ToastProvider>
      </AppRouterContext.Provider>,
    );

    assert.ok(html.includes(labels.action));
    assert.ok(html.includes(labels.title));
    assert.ok(html.includes(labels.message));
    assert.ok(html.includes(labels.cancel));
    assert.ok(html.includes(labels.confirm));
    assert.match(html, /<dialog/);
    assert.match(html, /aria-labelledby="confirm-dialog-title"/);
    assert.match(html, /aria-describedby="confirm-dialog-message"/);
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.match(html, /sm:w-auto/);
    assert.match(html, /type="button"/);
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
    assert.doesNotMatch(html, /undo|urungkan/i);
  }

  // Exact PRD id wording.
  const idHtml = renderToStaticMarkup(
    <AppRouterContext.Provider value={{ refresh() {} } as never}>
      <ToastProvider closeLabel={id.adminFeedback.dismiss}>
        <AdminDeleteProject
          projectId="project-id"
          labels={id.adminDeleteProject}
          feedback={id.adminFeedback}
          action={async () => ({ ok: true })}
        />
      </ToastProvider>
    </AppRouterContext.Provider>,
  );
  assert.ok(idHtml.includes("Hapus Project?"));
  assert.ok(idHtml.includes("Apakah kamu yakin ingin menghapus project ini?"));
  assert.ok(idHtml.includes("Batal"));
  assert.ok(idHtml.includes("Hapus"));
});
