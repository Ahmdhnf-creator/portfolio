import assert from "node:assert/strict";
import test from "node:test";

import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";

import { ToastProvider } from "@/components/ui";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import { AdminDeviceManagement } from "./AdminDeviceManagement";

function renderWithRouter(children: ReactNode): string {
  return renderToStaticMarkup(
    <AppRouterContext.Provider value={{ refresh() {} } as never}>
      <ToastProvider closeLabel="Dismiss">{children}</ToastProvider>
    </AppRouterContext.Provider>,
  );
}

const sampleDevices = [
  {
    id: "current-id",
    name: "Chrome on Windows",
    browser: "Chrome",
    os: "Windows",
    ip: "192.0.2.1",
    location: "Jakarta, ID",
    lastLoginAt: new Date("2026-12-12T00:00:00.000Z"),
    isActive: true,
    isCurrent: true,
    logoutAction: async () => {},
  },
  {
    id: "other-id",
    name: "Safari on iOS",
    browser: "Safari",
    os: "iOS",
    ip: null,
    location: "",
    lastLoginAt: new Date("2026-12-11T00:00:00.000Z"),
    isActive: false,
    isCurrent: false,
    logoutAction: async () => {},
  },
  {
    id: "pending-id",
    name: "Chrome on macOS",
    browser: "Chrome",
    os: "macOS",
    ip: "[...]",
    location: "[...]",
    lastLoginAt: new Date("2026-12-10T00:00:00.000Z"),
    isActive: true,
    isCurrent: false,
    logoutAction: async () => {},
  },
];

test("rendered device list id + en + fields + current + logout one + logout all other + `aria` + responsive + optional hidden", () => {
  for (const [locale, messages] of [
    ["id", id],
    ["en", en],
  ] as const) {
    const html = renderWithRouter(
      <AdminDeviceManagement
        locale={locale}
        labels={messages.adminDevices}
        devices={sampleDevices}
        logoutOtherAction={async () => {}}
        feedback={messages.adminFeedback}
      />,
    );

    assert.match(html, /aria-labelledby="admin-devices-title"/);
    assert.match(html, /id="admin-devices-title"/);
    assert.match(html, /aria-disabled="(?:true|false)"/);
    assert.match(html, /type="button"/);
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.match(html, /sm:flex-row/);
    assert.match(html, /lg:grid-cols-2/);
    assert.match(html, /aria-current="true"/);
    assert.match(html, /Chrome on Windows/);
    assert.match(html, /Chrome/);
    assert.match(html, /Windows/);
    assert.match(html, /192\.0\.2\.1/);
    assert.match(html, /Jakarta, ID/);
    assert.match(html, /<time/);
    assert.match(html, new RegExp(messages.adminDevices.name));
    assert.match(html, new RegExp(messages.adminDevices.browser));
    assert.match(html, new RegExp(messages.adminDevices.os));
    assert.match(html, new RegExp(messages.adminDevices.ip));
    assert.match(html, new RegExp(messages.adminDevices.location));
    assert.match(html, new RegExp(messages.adminDevices.lastLoginAt));
    assert.match(html, new RegExp(messages.adminDevices.active));
    assert.match(html, new RegExp(messages.adminDevices.inactive));
    assert.match(html, new RegExp(messages.adminDevices.current));
    assert.match(html, new RegExp(messages.adminDevices.logout));
    assert.match(html, new RegExp(messages.adminDevices.logoutAllOther));
    assert.doesNotMatch(
      html,
      /sessionId|session-token|accessToken|refreshToken/i,
    );
    assert.doesNotMatch(html, /authUid|adminId|role="admin"|isAdmin/i);
    assert.doesNotMatch(html, /rendered|test value|\[\.\.\.\]/i);
  }
});

test("rendered device list accurate empty + optional + placeholder + unavailable", () => {
  const empty = renderWithRouter(
    <AdminDeviceManagement
      locale="en"
      labels={en.adminDevices}
      devices={[]}
      logoutOtherAction={async () => {}}
      feedback={en.adminFeedback}
    />,
  );
  assert.match(empty, new RegExp(en.adminDevices.noDevices));
  assert.doesNotMatch(empty, /Chrome|Safari|192\.0\.2\.1|\[\.\.\.\]/i);
});
