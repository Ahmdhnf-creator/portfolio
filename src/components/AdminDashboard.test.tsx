import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import { AdminDashboard } from "./AdminDashboard";

const sampleOverview = {
  totalProjects: 4,
  published: 1,
  draft: 2,
  archived: 1,
  recentProjects: [
    {
      id: "project-id",
      title: "Project title",
      status: "Published" as const,
      createdAt: new Date("2026-12-12T00:00:00.000Z"),
    },
  ],
};

test("rendered dashboard statistics + recent projects + no extra metrics id + en", () => {
  for (const [locale, messages] of [
    ["id", id],
    ["en", en],
  ] as const) {
    const html = renderToStaticMarkup(
      <AdminDashboard
        locale={locale}
        labels={messages.adminDashboard}
        overview={sampleOverview}
      />,
    );
    const rendered = html.replace(/<[^>]*>/g, " ");

    assert.match(html, /aria-labelledby="admin-dashboard-title"/);
    assert.match(html, /id="admin-dashboard-title"/);
    assert.match(html, /aria-labelledby="admin-dashboard-recent-title"/);
    assert.match(html, /id="admin-dashboard-recent-title"/);
    assert.match(rendered, new RegExp(messages.adminDashboard.title));
    assert.match(rendered, new RegExp(messages.adminDashboard.totalProjects));
    assert.match(rendered, new RegExp(messages.adminDashboard.published));
    assert.match(rendered, new RegExp(messages.adminDashboard.draft));
    assert.match(rendered, new RegExp(messages.adminDashboard.archived));
    assert.match(rendered, new RegExp(messages.adminDashboard.recentProjects));
    assert.match(rendered, /Project title/);
    assert.match(
      rendered,
      new RegExp(messages.adminDashboard.statuses.Published),
    );
    assert.match(html, /<time dateTime="2026-12-12T00:00:00\.000Z"/);
    assert.match(rendered, /\b4\b/);
    assert.match(rendered, /\b1\b/);
    assert.match(rendered, /\b2\b/);
    assert.doesNotMatch(rendered, /analytics|visitors|views|traffic/i);
    assert.match(html, /sm:grid-cols-2/);
    assert.match(html, /lg:grid-cols-4/);
  }
});

test("rendered dashboard accurate zero + empty recent without invented content", () => {
  const html = renderToStaticMarkup(
    <AdminDashboard
      locale="en"
      labels={en.adminDashboard}
      overview={{
        totalProjects: 0,
        published: 0,
        draft: 0,
        archived: 0,
        recentProjects: [],
      }}
    />,
  );

  assert.match(html, new RegExp(en.adminDashboard.noRecentProjects));
  assert.doesNotMatch(html, /Project title|\[\.\.\.\]|\[Portfolio Title\]/i);
  assert.doesNotMatch(html, /<ul/);
});
