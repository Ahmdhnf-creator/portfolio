import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { ToastProvider } from "@/components/ui";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import { AdminChangePassword } from "./AdminChangePassword";

test("rendered change password id + en + current required + new + confirm + `aria` + keyboard + responsive", () => {
  for (const [, messages] of [
    ["id", id],
    ["en", en],
  ] as const) {
    const html = renderToStaticMarkup(
      <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
        <AdminChangePassword
          labels={messages.adminPassword}
          action={async () => ({ ok: true })}
        />
      </ToastProvider>,
    );

    assert.match(html, /aria-labelledby="admin-change-password-title"/);
    assert.match(html, /id="admin-change-password-title"/);
    assert.match(html, /name="currentPassword"/);
    assert.match(html, /name="newPassword"/);
    assert.match(html, /name="confirmPassword"/);
    assert.match(html, /autoComplete="current-password"/);
    assert.match(html, /autoComplete="new-password"/);
    assert.equal((html.match(/required=""/g) ?? []).length, 3);
    assert.equal((html.match(/aria-required="true"/g) ?? []).length, 3);
    assert.equal((html.match(/type="password"/g) ?? []).length, 3);
    assert.equal((html.match(/type="submit"/g) ?? []).length, 1);
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.match(html, /sm:/);
    assert.match(html, new RegExp(messages.adminPassword.title));
    assert.match(html, new RegExp(messages.adminPassword.currentPassword));
    assert.match(html, new RegExp(messages.adminPassword.newPassword));
    assert.match(html, new RegExp(messages.adminPassword.confirmPassword));
    assert.match(html, new RegExp(messages.adminPassword.submit));
    assert.doesNotMatch(html, /\[\.\.\.\]|rendered|test value/i);
  }
});
