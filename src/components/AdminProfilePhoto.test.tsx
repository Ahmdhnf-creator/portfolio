import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { ToastProvider } from "@/components/ui";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import { AdminProfilePhoto } from "./AdminProfilePhoto";

const labels = en.adminProfile;

function renderedPhoto(
  photo: string | null,
  messages: typeof en | typeof id = en,
): string {
  return renderToStaticMarkup(
    <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
      <AdminProfilePhoto
        photo={photo}
        labels={messages.adminProfile}
        action={async () => {}}
        feedback={messages.adminFeedback}
      />
    </ToastProvider>,
  );
}

test("rendered profile photo id + en + optional photo + keyboard + `aria` + responsive + no placeholder", () => {
  for (const [, messages] of [
    ["id", id],
    ["en", en],
  ] as const) {
    const withPhoto = renderedPhoto(
      "https://example.invalid/photo.jpg",
      messages,
    );
    const withoutPhoto = renderedPhoto(null, messages);
    const pendingPhoto = renderedPhoto("[...]", messages);

    assert.match(withPhoto, /<img/);
    assert.match(withPhoto, /src="https:\/\/example\.invalid\/photo\.jpg"/);
    assert.match(withPhoto, /alt="[^"]+"/);
    assert.doesNotMatch(withPhoto, /alt=""|alt="\[\.\.\.\]"/);
    assert.match(withPhoto, new RegExp(messages.adminProfile.photo));
    assert.match(withPhoto, /type="file"/);
    assert.match(withPhoto, /name="photo"/);
    assert.match(withPhoto, /accept="image\/jpeg,image\/png,image\/webp"/);
    assert.match(withPhoto, /type="submit"/);
    assert.match(withPhoto, /focus-visible/);
    assert.match(withPhoto, /w-full/);
    assert.match(withPhoto, /sm:flex-row/);
    assert.doesNotMatch(withPhoto, /\[\.\.\.\].*src|src="\[\.\.\.\]"/);
    assert.doesNotMatch(withoutPhoto, /<img/);
    assert.doesNotMatch(withoutPhoto, /src="\[\.\.\.\]"|src=""/);
    assert.doesNotMatch(pendingPhoto, /<img/);
  }
});

test("rendered profile photo hides blank + placeholder + invalid + empty URL", () => {
  for (const photo of ["", " ", null, "[...]", "not-a-url"]) {
    const html = renderedPhoto(photo, { ...en, adminProfile: labels });
    assert.doesNotMatch(html, /<img/);
    assert.doesNotMatch(html, /src="\[\.\.\.\]"|src=""/);
  }
});
