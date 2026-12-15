import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { mock } from "bun:test";

// Passthrough Link preserving props (another test file's bare mock drops
// className/aria-current in the shared full-suite registry).
mock.module("next/link", () => ({
  default: (props: {
    href: string;
    className?: string;
    "aria-current"?:
      | boolean
      | "page"
      | "step"
      | "location"
      | "date"
      | "time"
      | "true"
      | "false";
    children?: React.ReactNode;
  }) => (
    <a
      href={props.href}
      className={props.className}
      aria-current={props["aria-current"]}
    >
      {props.children}
    </a>
  ),
}));

const { WorksCategoryNav } = await import("./WorksCategoryNav");

const tiles = [
  {
    key: "graphicDesign" as const,
    label: "Graphic Design",
    href: "/en/works?categoryId=gd-1",
    count: 2,
    active: false,
    available: true,
  },
  {
    key: "webDevelopment" as const,
    label: "Web Development",
    href: "/en/works?categoryId=web-1",
    count: 0,
    active: true,
    available: true,
  },
  {
    key: "uiDesign" as const,
    label: "UI Design",
    href: null,
    count: 0,
    active: false,
    available: false,
  },
];

test("rendered works category nav: 3 side-by-side tiles, active aria-current, unavailable not a link, keyboard native links", () => {
  const html = renderToStaticMarkup(
    <WorksCategoryNav label="Categories" tiles={tiles} />,
  );

  assert.match(html, /<nav[^>]*aria-label="Categories"/);
  assert.match(html, /grid-cols-1/);
  assert.match(html, /sm:grid-cols-3/);
  assert.ok(html.includes("Graphic Design"));
  assert.ok(html.includes("Web Development"));
  assert.ok(html.includes("UI Design"));
  assert.ok(html.includes("2"));
  assert.match(html, /href="\/en\/works\?categoryId=gd-1"/);
  assert.match(html, /href="\/en\/works\?categoryId=web-1"/);
  assert.match(
    html,
    /aria-current="true"[^>]*href="\/en\/works\?categoryId=web-1"|href="\/en\/works\?categoryId=web-1"[^>]*aria-current="true"/,
  );
  assert.doesNotMatch(html, /href="\/en\/works\?categoryId=undefined"/);
  assert.match(html, /aria-disabled="true"/);
  assert.match(html, /focus-visible/);
  assert.doesNotMatch(html, /<select|<input|<form/);
});

test("tile labels carry font-display class (Task 6 redesign)", () => {
  const html = renderToStaticMarkup(
    <WorksCategoryNav label="Categories" tiles={tiles} />,
  );

  assert.match(html, /font-display/);
});
