import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { ConfirmDialog } from "@/components/ui/dialog";

test("rendered confirmation dialog + exact labels + a11y + keyboard + responsive + no email", () => {
  const html = renderToStaticMarkup(
    <ConfirmDialog
      open
      title="Keluar dari Dashboard?"
      message="Apakah kamu yakin ingin keluar dari Dashboard Admin?"
      cancelLabel="Batal"
      confirmLabel="Logout"
      onCancel={() => {}}
      onConfirm={() => {}}
    />,
  );

  assert.match(html, /Keluar dari Dashboard\?/);
  assert.match(html, /Apakah kamu yakin ingin keluar dari Dashboard Admin\?/);
  assert.match(html, /Batal/);
  assert.match(html, /Logout/);
  assert.match(html, /aria-labelledby="confirm-dialog-title"/);
  assert.match(html, /aria-describedby="confirm-dialog-message"/);
  assert.match(html, /id="confirm-dialog-title"/);
  assert.match(html, /id="confirm-dialog-message"/);
  assert.match(html, /<dialog/);
  assert.match(html, /type="button"/);
  assert.match(html, /flex-col-reverse/);
  assert.match(html, /sm:flex-row/);
  assert.match(html, /calc\(100%-2rem\)/);
  assert.doesNotMatch(html, /logout-email/i);
});

test("rendered logout id + en dictionary output + ConfirmDialog", async () => {
  const en = (await import("@/i18n/messages/en.json")).default;
  const id = (await import("@/i18n/messages/id.json")).default;

  assert.deepEqual(id.adminLogout, {
    title: "Keluar dari Dashboard?",
    message: "Apakah kamu yakin ingin keluar dari Dashboard Admin?",
    cancel: "Batal",
    logout: "Logout",
  });
  assert.deepEqual(en.adminLogout, {
    title: "Leave Dashboard?",
    message: "Are you sure you want to leave the Admin Dashboard?",
    cancel: "Cancel",
    logout: "Logout",
  });

  for (const labels of [id.adminLogout, en.adminLogout]) {
    const html = renderToStaticMarkup(
      <ConfirmDialog
        open
        title={labels.title}
        message={labels.message}
        cancelLabel={labels.cancel}
        confirmLabel={labels.logout}
        onCancel={() => {}}
        onConfirm={() => {}}
      />,
    );
    assert.match(
      html,
      new RegExp(labels.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    );
    assert.match(
      html,
      new RegExp(labels.message.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    );
    assert.match(html, new RegExp(labels.cancel));
    assert.match(html, new RegExp(labels.logout));
  }
});
