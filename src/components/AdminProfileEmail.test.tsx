import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { ToastProvider } from "@/components/ui";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import { AdminProfileEmail } from "./AdminProfileEmail";

test("rendered profile email id + en + verification + current + new + `aria` + responsive", () => {
  for (const [, messages] of [
    ["id", id],
    ["en", en],
  ] as const) {
    const html = renderToStaticMarkup(
      <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
        <AdminProfileEmail
          email="admin@example.invalid"
          labels={messages.adminProfile}
          action={async () => ({ ok: true })}
        />
      </ToastProvider>,
    );

    assert.match(html, /aria-labelledby="admin-profile-email-title"/);
    assert.match(html, /id="admin-profile-email-title"/);
    assert.match(html, /type="email"/);
    assert.match(html, /name="email"/);
    assert.match(html, /required=""/);
    assert.match(html, /aria-required="true"/);
    assert.match(html, /autoComplete="email"/);
    assert.match(html, /admin@example\.invalid/);
    assert.match(html, /type="submit"/);
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.match(html, /sm:flex-row/);
    assert.match(html, new RegExp(messages.adminProfile.email));
    assert.match(html, new RegExp(messages.adminProfile.currentEmail));
    assert.match(html, new RegExp(messages.adminProfile.newEmail));
    assert.match(html, new RegExp(messages.adminProfile.requestVerification));
    assert.doesNotMatch(html, /\[\.\.\.\]|rendered|test value/i);
  }
});
