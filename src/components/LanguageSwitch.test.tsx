import assert from "node:assert/strict";
import test from "node:test";
import type { ReactNode } from "react";

import { renderToStaticMarkup } from "react-dom/server";

// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { mock } from "bun:test";

type CapturedLink = {
  href: string;
  hrefLang?: string;
  lang?: string;
  "aria-label"?: string;
  "aria-current"?: string | boolean;
  className?: string;
  children?: ReactNode;
  onClick?: (event: { preventDefault: () => void }) => void | Promise<void>;
};

let renderedLinks: CapturedLink[] = [];
let pushedHref = "";

mock.module("next/navigation", () => ({
  usePathname: () => "/en/admin",
  useRouter: () => ({
    push(href: string) {
      pushedHref = href;
    },
  }),
}));
mock.module("next/link", () => ({
  default(props: CapturedLink) {
    renderedLinks.push(props);
    return <a href={props.href}>{props.children}</a>;
  },
}));

const { LanguageSwitch } = await import("./LanguageSwitch");

test("language switch renders id + en + current + keyboard + focus", () => {
  renderedLinks = [];
  renderToStaticMarkup(<LanguageSwitch locale="en" onSelect={() => {}} />);

  const idLink = renderedLinks.find((link) => link.href === "/id/admin");
  const enLink = renderedLinks.find((link) => link.href === "/en/admin");
  assert.ok(idLink);
  assert.ok(enLink);
  assert.equal(renderedLinks.length, 2);
  assert.equal(idLink.hrefLang, "id");
  assert.equal(enLink.hrefLang, "en");
  assert.equal(idLink.lang, "id");
  assert.equal(enLink.lang, "en");
  assert.equal(idLink["aria-label"], "Indonesian");
  assert.equal(enLink["aria-label"], "English");
  assert.equal(enLink["aria-current"], "true");
  assert.equal(idLink["aria-current"], undefined);
  assert.match(idLink.className ?? "", /focus-visible/);
  assert.ok(idLink.onClick); // native keyboard + optional persistence.
});

test("admin onSelect runs before navigation + persistence + public stays native", async () => {
  renderedLinks = [];
  pushedHref = "";
  let selected = "";
  let prevented = false;
  const originalDocument = globalThis.document;
  const originalWindow = globalThis.window;
  globalThis.document = { cookie: "" } as Document;
  globalThis.window = {
    location: { protocol: "http:" },
  } as Window & typeof globalThis;

  try {
    renderToStaticMarkup(
      <LanguageSwitch
        locale="en"
        onSelect={(target) => {
          selected = target;
        }}
      />,
    );
    const idLink = renderedLinks.find((link) => link.href === "/id/admin");
    assert.ok(idLink?.onClick);
    await idLink.onClick({
      preventDefault() {
        prevented = true;
      },
    });

    assert.equal(selected, "id");
    assert.equal(pushedHref, "/id/admin");
    assert.equal(prevented, true);
    assert.match(globalThis.document.cookie, /NEXT_LOCALE=id/);

    renderedLinks = [];
    renderToStaticMarkup(<LanguageSwitch locale="en" />);
    const publicLink = renderedLinks.find((link) => link.href === "/id/admin");
    assert.ok(publicLink?.onClick);
    let publicPrevented = false;
    await publicLink.onClick({
      preventDefault() {
        publicPrevented = true;
      },
    });
    assert.equal(publicPrevented, false);
  } finally {
    if (originalDocument === undefined) {
      delete (globalThis as { document?: Document }).document;
    } else {
      globalThis.document = originalDocument;
    }
    if (originalWindow === undefined) {
      delete (globalThis as { window?: Window }).window;
    } else {
      globalThis.window = originalWindow;
    }
  }
});
