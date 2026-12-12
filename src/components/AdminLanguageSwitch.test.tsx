import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";

// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { mock } from "bun:test";

import { ToastProvider } from "@/components/ui";

mock.module("server-only", () => ({}));

const { AdminLanguageSwitch } = await import("./AdminLanguageSwitch");

test("rendered admin language + saved switch + keyboard + `aria`, shared feedback", () => {
  const html = renderToStaticMarkup(
    <AppRouterContext.Provider value={{ refresh() {} } as never}>
      <ToastProvider closeLabel="Dismiss">
        <AdminLanguageSwitch
          locale="en"
          feedback={{ success: "Success", failure: "Failure" }}
        />
      </ToastProvider>
    </AppRouterContext.Provider>,
  );

  assert.match(html, /aria-label="Language"/);
  assert.match(html, /aria-current="true"/);
  assert.match(html, /hrefLang="id"/);
  assert.match(html, /hrefLang="en"/);
  assert.match(html, /focus-visible/);
  assert.doesNotMatch(html, /rendered|test value|\[\.\.\.\]/i);
});
