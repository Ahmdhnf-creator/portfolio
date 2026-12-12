import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import en from "@/i18n/messages/en.json";
import id from "@/i18n/messages/id.json";

import { AdminProjects } from "./AdminProjects";

const sampleProjects = [
  {
    id: "draft-id",
    title: "Draft title",
    categoryId: "category-id",
    subCategoryId: null,
    thumbnail: "[...]",
    description: "Draft description",
    status: "Draft" as const,
    featured: false,
    createdAt: new Date("2026-12-12T00:00:00.000Z"),
    updatedAt: new Date("2026-12-12T01:00:00.000Z"),
    category: { id: "category-id", name: "Category name" },
    subCategory: null,
  },
  {
    id: "published-id",
    title: "Published title",
    categoryId: "category-id",
    subCategoryId: "sub-category-id",
    thumbnail: "",
    description: "Published description",
    status: "Published" as const,
    featured: true,
    createdAt: new Date("2026-12-11T00:00:00.000Z"),
    updatedAt: new Date("2026-12-11T01:00:00.000Z"),
    category: { id: "category-id", name: "Category name" },
    subCategory: {
      id: "sub-category-id",
      name: "SubCategory name",
      categoryId: "category-id",
    },
  },
  {
    id: "archived-id",
    title: "Archived title",
    categoryId: "category-id",
    subCategoryId: "sub-category-id",
    thumbnail: null,
    description: "Archived description",
    status: "Archived" as const,
    featured: false,
    createdAt: new Date("2026-12-10T00:00:00.000Z"),
    updatedAt: new Date("2026-12-10T01:00:00.000Z"),
    category: { id: "category-id", name: "Category name" },
    subCategory: {
      id: "sub-category-id",
      name: "SubCategory name",
      categoryId: "category-id",
    },
  },
].map((project) => ({ ...project, thumbnail: project.thumbnail ?? "" }));

test("rendered project list + detail + all statuses + core fields + `aria` + keyboard + responsive + i18n + no search + placeholder hidden", () => {
  for (const [locale, messages] of [
    ["id", id],
    ["en", en],
  ] as const) {
    const html = renderToStaticMarkup(
      <AdminProjects
        locale={locale}
        labels={messages.adminProjects}
        projects={sampleProjects}
      />,
    );

    assert.match(html, /aria-labelledby="admin-projects-title"/);
    assert.match(html, /id="admin-projects-title"/);
    assert.match(html, /<summary/);
    assert.match(html, /<details/);
    assert.match(html, /<dl/);
    assert.match(html, /<dt/);
    assert.match(html, /<dd/);
    assert.match(html, /Draft title/);
    assert.match(html, /Published title/);
    assert.match(html, /Archived title/);
    assert.match(html, /Draft description/);
    assert.match(html, /Published description/);
    assert.match(html, /Archived description/);
    assert.match(html, /Category name/);
    assert.match(html, /SubCategory name/);
    assert.match(html, new RegExp(messages.adminProjects.title));
    assert.match(html, new RegExp(messages.adminProjects.name));
    assert.match(html, new RegExp(messages.adminProjects.status));
    assert.match(html, new RegExp(messages.adminProjects.category));
    assert.match(html, new RegExp(messages.adminProjects.subCategory));
    assert.match(html, new RegExp(messages.adminProjects.description));
    assert.match(html, new RegExp(messages.adminProjects.createdAt));
    assert.match(html, new RegExp(messages.adminProjects.updatedAt));
    assert.match(html, new RegExp(messages.adminProjects.featured));
    assert.match(html, new RegExp(messages.adminProjects.statuses.Draft));
    assert.match(html, new RegExp(messages.adminProjects.statuses.Published));
    assert.match(html, new RegExp(messages.adminProjects.statuses.Archived));
    assert.match(html, /w-full/);
    assert.match(html, /sm:flex-row/);
    assert.match(html, /lg:grid-cols-2/);
    assert.match(html, /focus-visible/);
    assert.doesNotMatch(
      html,
      /name="search"|name="q"|name="query"|name="name-search"/i,
    );
    assert.doesNotMatch(html, /search project|cari nama|cari project/i);
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|rendered|test value|\[Portfolio Title\]/i,
    );
    assert.doesNotMatch(html, /src="\[\.\.\.\]"|src=""/);
  }
});

test('rendered project name hides `[...]`, `""`, blank, `null`, unavailable output', () => {
  for (const title of ["[...]", "", "   ", null, "unavailable", "null"]) {
    const html = renderToStaticMarkup(
      <AdminProjects
        locale="en"
        labels={en.adminProjects}
        projects={[
          {
            ...sampleProjects[0],
            title: title as string,
          },
        ]}
      />,
    );

    assert.doesNotMatch(html, /\[\.\.\.\]/);
    assert.doesNotMatch(html, /<dd[^>]*>\s*<\/dd>/);
    assert.doesNotMatch(html, /<span[^>]*min-w-0[^>]*>\s*<\/span>/);
  }
});

test("rendered project list hides unavailable category output", () => {
  const html = renderToStaticMarkup(
    <AdminProjects
      locale="en"
      labels={en.adminProjects}
      projects={[
        {
          ...sampleProjects[0],
          category: null as never,
        },
      ]}
    />,
  );

  assert.doesNotMatch(html, /\[\.\.\.\]|Category name/i);
});

test('rendered project list hides `[...]`, `""`, blank, `null`, invalid + unavailable timestamps', () => {
  for (const timestamp of [
    "[...]",
    "",
    "   ",
    null,
    new Date("invalid"),
    "unavailable",
  ]) {
    const html = renderToStaticMarkup(
      <AdminProjects
        locale="en"
        labels={en.adminProjects}
        projects={[
          {
            ...sampleProjects[0],
            createdAt: timestamp as Date,
            updatedAt: timestamp as Date,
          },
        ]}
      />,
    );

    assert.doesNotMatch(html, /\[\.\.\.\]/);
    assert.doesNotMatch(html, /<time[^>]*>\s*<\/time>/);
    assert.doesNotMatch(html, /<dd[^>]*>\s*<\/dd>/);
  }
});

test('rendered project list hides `[...]`, `""`, blank, `null`, unavailable Featured output', () => {
  for (const featured of ["[...]", "", "   ", null]) {
    const html = renderToStaticMarkup(
      <AdminProjects
        locale="en"
        labels={en.adminProjects}
        projects={[
          {
            ...sampleProjects[0],
            featured: featured as unknown as boolean,
          },
        ]}
      />,
    );

    assert.doesNotMatch(html, /\[\.\.\.\]/);
    assert.doesNotMatch(html, /<dd[^>]*>\s*(Featured|Not Featured)\s*<\/dd>/i);
    assert.doesNotMatch(html, /<dd[^>]*>\s*<\/dd>/);
  }
});

test("rendered Projects Create action id + en + keyboard + responsive + no hardcoded output", () => {
  for (const [locale, messages] of [
    ["id", id],
    ["en", en],
  ] as const) {
    const html = renderToStaticMarkup(
      <AdminProjects
        locale={locale}
        labels={messages.adminProjects}
        projects={[]}
      />,
    );
    assert.ok(html.includes(messages.adminProjects.create));
    assert.ok(html.includes(`href="/${locale}/admin/projects/create"`));
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.match(html, /sm:flex-row/);
    assert.match(html, /sm:w-auto/);
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
  }
});

test("rendered Projects Edit action id + en + keyboard + responsive + no hardcoded output", () => {
  for (const [locale, messages] of [
    ["id", id],
    ["en", en],
  ] as const) {
    const html = renderToStaticMarkup(
      <AdminProjects
        locale={locale}
        labels={messages.adminProjects}
        projects={sampleProjects.slice(0, 1)}
      />,
    );
    assert.ok(html.includes(messages.adminProjects.edit));
    assert.ok(html.includes(`href="/${locale}/admin/projects/draft-id/edit"`));
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
  }
});

test("rendered Projects Delete action + exact dialog id + en + keyboard + responsive", async () => {
  const { AppRouterContext } =
    await import("next/dist/shared/lib/app-router-context.shared-runtime");
  const { ToastProvider } = await import("@/components/ui");

  for (const [locale, messages] of [
    ["id", id],
    ["en", en],
  ] as const) {
    const html = renderToStaticMarkup(
      <AppRouterContext.Provider value={{ refresh() {} } as never}>
        <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
          <AdminProjects
            locale={locale}
            labels={messages.adminProjects}
            projects={sampleProjects.slice(0, 1)}
            deleteLabels={messages.adminDeleteProject}
            feedback={messages.adminFeedback}
            deleteAction={async () => ({ ok: true })}
          />
        </ToastProvider>
      </AppRouterContext.Provider>,
    );
    assert.ok(html.includes(messages.adminDeleteProject.action));
    assert.ok(html.includes(messages.adminDeleteProject.title));
    assert.ok(html.includes(messages.adminDeleteProject.message));
    assert.ok(html.includes(messages.adminDeleteProject.cancel));
    assert.ok(html.includes(messages.adminDeleteProject.confirm));
    assert.match(html, /<dialog/);
    assert.match(html, /focus-visible/);
    assert.match(html, /w-full/);
    assert.match(html, /sm:w-auto/);
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
  }
});

test("rendered Projects Status select id + en + Draft/Published/Archived + no Deleted", async () => {
  const { AppRouterContext } =
    await import("next/dist/shared/lib/app-router-context.shared-runtime");
  const { ToastProvider } = await import("@/components/ui");

  for (const [locale, messages] of [
    ["id", id],
    ["en", en],
  ] as const) {
    const html = renderToStaticMarkup(
      <AppRouterContext.Provider value={{ refresh() {} } as never}>
        <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
          <AdminProjects
            locale={locale}
            labels={messages.adminProjects}
            projects={sampleProjects.slice(0, 1)}
            feedback={messages.adminFeedback}
            statusAction={async () => ({ ok: true })}
          />
        </ToastProvider>
      </AppRouterContext.Provider>,
    );
    assert.match(html, /<select/);
    assert.ok(
      html.includes(`aria-label="${messages.adminProjects.changeStatus}"`),
    );
    assert.ok(html.includes(messages.adminProjects.statuses.Published));
    assert.ok(html.includes(messages.adminProjects.statuses.Archived));
    assert.match(html, /value="Draft"/);
    assert.match(html, /value="Draft" selected|selected[^>]*value="Draft"/);
    assert.match(html, /focus-visible/);
    assert.doesNotMatch(html, /Deleted/i);
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
  }
});

test("rendered Projects Featured toggle only Published id + en + checked slot + no invented", async () => {
  const { AppRouterContext } =
    await import("next/dist/shared/lib/app-router-context.shared-runtime");
  const { ToastProvider } = await import("@/components/ui");

  for (const messages of [id, en]) {
    const published = renderToStaticMarkup(
      <AppRouterContext.Provider value={{ refresh() {} } as never}>
        <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
          <AdminProjects
            locale="en"
            labels={messages.adminProjects}
            projects={[sampleProjects[1]]}
            feedback={messages.adminFeedback}
            featuredAction={async () => ({ ok: true })}
          />
        </ToastProvider>
      </AppRouterContext.Provider>,
    );
    assert.match(published, /role="switch"/);
    assert.match(published, /<input[^>]*\bchecked\b/); // sampleProjects[1] featured=true
    assert.ok(published.includes(messages.adminProjects.featured));

    const draft = renderToStaticMarkup(
      <AppRouterContext.Provider value={{ refresh() {} } as never}>
        <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
          <AdminProjects
            locale="en"
            labels={messages.adminProjects}
            projects={[sampleProjects[0]]}
            feedback={messages.adminFeedback}
            featuredAction={async () => ({ ok: true })}
          />
        </ToastProvider>
      </AppRouterContext.Provider>,
    );
    assert.doesNotMatch(draft, /role="switch"/); // Draft: toggle hidden
    assert.doesNotMatch(
      published + draft,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
  }
});

test('rendered project status hides `[...]`, `""`, blank, `null`, unavailable, invalid output (no empty wrappers)', () => {
  for (const status of ["[...]", "", "   ", null, "unavailable", "Deleted"]) {
    const html = renderToStaticMarkup(
      <AdminProjects
        locale="en"
        labels={en.adminProjects}
        projects={[
          {
            ...sampleProjects[0],
            status: status as never,
          },
        ]}
      />,
    );
    assert.doesNotMatch(html, /\[\.\.\.\]|Deleted/i);
    assert.doesNotMatch(html, /<dd[^>]*>\s*<\/dd>/);
    assert.doesNotMatch(html, /<span class="shrink-0[^>]*>\s*<\/span>/);
    assert.doesNotMatch(html, />Status</i);
  }
});

test("rendered archive mode (088): Archive title + no Create + Archived only from caller + accurate empty", () => {
  for (const messages of [en, id]) {
    const archivedOnly = sampleProjects.filter((p) => p.status === "Archived");
    const html = renderToStaticMarkup(
      <AdminProjects
        locale="en"
        labels={{
          ...messages.adminProjects,
          title: messages.adminArchive.title,
          create: "",
          noProjects: messages.adminArchive.empty,
        }}
        projects={archivedOnly}
      />,
    );
    assert.ok(html.includes(messages.adminArchive.title));
    assert.ok(html.includes("Archived title"));
    assert.doesNotMatch(html, /Draft title|Published title/);
    assert.doesNotMatch(html, /\/admin\/projects\/create/);
    assert.ok(html.includes(messages.adminProjects.statuses.Archived));

    const emptyHtml = renderToStaticMarkup(
      <AdminProjects
        locale="en"
        labels={{
          ...messages.adminProjects,
          title: messages.adminArchive.title,
          create: "",
          noProjects: messages.adminArchive.empty,
        }}
        projects={[]}
      />,
    );
    assert.ok(emptyHtml.includes(messages.adminArchive.empty));
  }
});

test("rendered archive restore only for Archived (089): explicit Draft default; hidden for Draft project", async () => {
  const { AppRouterContext } =
    await import("next/dist/shared/lib/app-router-context.shared-runtime");
  const { ToastProvider } = await import("@/components/ui");

  const restoreLabelsFor = (messages: typeof en | typeof id) => ({
    restore: messages.adminArchive.restore,
    restoreStatus: messages.adminArchive.restoreStatus,
    statuses: {
      Draft: messages.adminProjects.statuses.Draft,
      Published: messages.adminProjects.statuses.Published,
    },
  });

  for (const messages of [en, id]) {
    const archived = sampleProjects.filter((p) => p.status === "Archived");
    const html = renderToStaticMarkup(
      <AppRouterContext.Provider value={{ refresh() {} } as never}>
        <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
          <AdminProjects
            locale="en"
            labels={{
              ...messages.adminProjects,
              title: messages.adminArchive.title,
              create: "",
              noProjects: messages.adminArchive.empty,
            }}
            projects={archived}
            feedback={messages.adminFeedback}
            restoreLabels={restoreLabelsFor(messages)}
            restoreAction={async () => ({ ok: true })}
          />
        </ToastProvider>
      </AppRouterContext.Provider>,
    );
    assert.ok(html.includes(messages.adminArchive.restore));
    assert.match(html, /value="Draft"[^>]*selected|selected[^>]*value="Draft"/);
    assert.match(html, /value="Published"/);
    assert.doesNotMatch(html, /value="Archived"/);

    const draftHtml = renderToStaticMarkup(
      <AppRouterContext.Provider value={{ refresh() {} } as never}>
        <ToastProvider closeLabel={messages.adminFeedback.dismiss}>
          <AdminProjects
            locale="en"
            labels={messages.adminProjects}
            projects={[sampleProjects[0]]}
            feedback={messages.adminFeedback}
            restoreLabels={restoreLabelsFor(messages)}
            restoreAction={async () => ({ ok: true })}
          />
        </ToastProvider>
      </AppRouterContext.Provider>,
    );
    assert.ok(!draftHtml.includes(messages.adminArchive.restoreStatus));
  }
});

test("rendered project list accurate empty + optional hidden + no invented + no test value", () => {
  const html = renderToStaticMarkup(
    <AdminProjects locale="en" labels={en.adminProjects} projects={[]} />,
  );
  assert.match(html, new RegExp(en.adminProjects.noProjects));
  assert.doesNotMatch(
    html,
    /Draft title|Published title|Archived title|\[\.\.\.\]/i,
  );
});
