import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";

import { ToastProvider } from "@/components/ui";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import { AdminProjectFeatured } from "./AdminProjectFeatured";

test("rendered Featured switch id + en + checked/unchecked + keyboard + responsive + no invented", () => {
  for (const [messages, featured] of [
    [id, true],
    [en, false],
  ] as const) {
    const html = renderToStaticMarkup(
      <AppRouterContext.Provider value={{ refresh() {} } as never}>
        <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
          <AdminProjectFeatured
            projectId="project-id"
            featured={featured}
            label={messages.adminProjects.featured}
            feedback={messages.adminFeedback}
            action={async () => ({ ok: true })}
          />
        </ToastProvider>
      </AppRouterContext.Provider>,
    );

    assert.ok(html.includes(messages.adminProjects.featured));
    assert.match(html, /role="switch"/);
    assert.match(html, /type="checkbox"/);
    assert.match(html, /focus-visible|peer-focus-visible/);
    assert.match(html, /w-full|sm:w-auto/);
    if (featured) {
      assert.match(html, /<input[^>]*\bchecked\b/);
    } else {
      assert.doesNotMatch(html, /<input[^>]*\bchecked\b/);
    }
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
  }
});
