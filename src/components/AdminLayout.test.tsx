import assert from "node:assert/strict";
import test from "node:test";

// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { mock } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

mock.module("server-only", () => ({}));
mock.module("next/navigation", () => ({
  usePathname: () => "/en/admin",
  useRouter: () => ({ push() {} }),
  redirect() {},
}));

const { AdminLayout } = await import("./AdminLayout");

function hasClassToken(html: string, token: string): boolean {
  return [...html.matchAll(/class="([^"]*)"/g)].some((match) =>
    (match[1] ?? "").split(/\s+/).includes(token),
  );
}

function renderAdminLayout(
  locale: "id" | "en",
  messages: typeof en | typeof id,
  theme: "light" | "dark" = "light",
): string {
  return renderToStaticMarkup(
    <AdminLayout
      locale={locale}
      theme={theme}
      labels={messages.adminSidebar}
      logoutLabels={messages.adminLogout}
      themeLabels={messages.adminTheme}
      feedbackLabels={messages.adminFeedback}
    >
      <div>Content</div>
    </AdminLayout>,
  );
}

test("095 a11y: skip link targets admin main landmark (id + en)", () => {
  for (const [locale, messages] of [
    ["en", en],
    ["id", id],
  ] as const) {
    const html = renderAdminLayout(locale, messages);
    assert.match(html, /href="#admin-main-content"/);
    assert.ok(html.includes(messages.adminSidebar.skipToContent));
    assert.match(html, /id="admin-main-content"[^>]*tabindex="-1"/);
    // Skip link is visually hidden until focused.
    assert.match(html, /sr-only[^"]*focus:not-sr-only/);
  }
});

test("admin layout applies light + dark + no flash + public isolation + rendered theme", () => {
  const light = renderAdminLayout("en", en, "light");
  const dark = renderAdminLayout("en", en, "dark");

  assert.match(light, /aria-pressed="false"/);
  assert.ok(!hasClassToken(light, "dark"));
  assert.ok(hasClassToken(dark, "dark"));
  assert.match(dark, /aria-pressed="true"/);
  assert.match(dark, /dark:bg-zinc-950/);
  assert.match(dark, /dark:text-zinc-100/);
  assert.doesNotMatch(dark, /localStorage|sessionStorage/i);
});

test("admin layout renders sidebar only + ordered menu + logout bottom + view portfolio", () => {
  const html = renderAdminLayout("en", en);
  const menu = html.match(/<ul[\s\S]*?<\/ul>/)?.[0] ?? "";
  const labels = [
    en.adminSidebar.dashboard,
    en.adminSidebar.projects,
    en.adminSidebar.categories,
    en.adminSidebar.archive,
    en.adminSidebar.viewPortfolio,
    en.adminSidebar.logout,
  ];

  assert.match(html, /<aside/);
  assert.match(html, /<nav aria-label="Admin navigation"/);
  assert.doesNotMatch(html, /<header/i);
  assert.doesNotMatch(html, /top navbar/i);
  assert.match(html, /<button type="button"/);
  assert.match(html, /<dialog/);
  assert.match(html, /aria-labelledby="confirm-dialog-title"/);
  assert.match(html, /aria-describedby="confirm-dialog-message"/);
  assert.match(html, /md:grid/);
  assert.match(html, /md:grid-cols-\[15rem_minmax\(0,1fr\)\]/);
  assert.match(html, /md:sticky/);
  assert.match(html, /md:h-screen/);
  assert.match(html, /mt-auto/);
  assert.match(html, /href="\/en\/admin"/);
  assert.match(html, /href="\/en\/admin\/projects"/);
  assert.match(html, /href="\/en\/admin\/categories"/);
  assert.match(html, /href="\/en\/admin\/archive"/);
  assert.match(html, /href="\/en"/);
  assert.doesNotMatch(html, /admin\/dashboard|admin\/projects-settings/i);

  let previous = -1;
  for (const label of labels) {
    const index = menu.indexOf(label);
    assert.ok(index > previous, `${label} out of order`);
    previous = index;
  }
  assert.match(
    menu.slice(menu.lastIndexOf("<li")),
    new RegExp(en.adminSidebar.logout),
  );
});

test("admin layout labels + logout + view portfolio render id + en", () => {
  for (const [locale, messages] of [
    ["id", id],
    ["en", en],
  ] as const) {
    const html = renderAdminLayout(locale, messages);
    const menu = html.match(/<ul[\s\S]*?<\/ul>/)?.[0] ?? "";

    for (const label of [
      messages.adminSidebar.dashboard,
      messages.adminSidebar.projects,
      messages.adminSidebar.categories,
      messages.adminSidebar.archive,
      messages.adminSidebar.viewPortfolio,
      messages.adminSidebar.logout,
    ]) {
      assert.match(menu, new RegExp(label));
    }
    assert.match(menu, new RegExp(`href="/${locale}"`));
    assert.match(menu, new RegExp(`href="/${locale}/admin"`));
    assert.match(html, new RegExp(messages.adminLogout.title));
    assert.match(html, new RegExp(messages.adminLogout.message));
    assert.match(html, new RegExp(messages.adminLogout.cancel));
    assert.match(html, new RegExp(messages.adminSidebar.logout));
  }
});
