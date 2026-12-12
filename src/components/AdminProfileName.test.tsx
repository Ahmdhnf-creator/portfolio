import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { ToastProvider } from "@/components/ui";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import { AdminProfileName } from "./AdminProfileName";

test("rendered profile name id + en + required + keyboard + `aria` + responsive", () => {
  for (const [, messages] of [
    ["id", id],
    ["en", en],
  ] as const) {
    const html = renderToStaticMarkup(
      <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
        <AdminProfileName
          name="Admin name"
          labels={messages.adminProfile}
          action={async () => {}}
          feedback={messages.adminFeedback}
        />
      </ToastProvider>,
    );

    assert.match(html, /aria-labelledby="admin-profile-title"/);
    assert.match(html, /id="admin-profile-title"/);
    assert.match(html, /type="submit"/);
    assert.match(html, /type="text"/);
    assert.match(html, /required=""/);
    assert.match(html, /aria-required="true"/);
    assert.match(html, /name="name"/);
    assert.match(html, /value="Admin name"/); // `renderToStaticMarkup`.
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.match(html, /sm:flex-row/);
    assert.match(html, new RegExp(messages.adminProfile.title));
    assert.match(html, new RegExp(messages.adminProfile.name));
    assert.match(html, new RegExp(messages.adminProfile.save));
    assert.doesNotMatch(html, /\[\.\.\.\]|rendered|test value/i);
  }
});
