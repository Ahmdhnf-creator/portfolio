import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { mock } from "bun:test";

mock.module("next/link", () => ({
  default: function Link({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  }) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  },
}));

const { TalkMiniForm } = await import("./TalkMiniForm");

test("TalkMiniForm renders label, input with placeholder, light pill submit button, no form action", () => {
  const labels = {
    talkLabel: "LET'S TALK",
    talkNamePlaceholder: "Ahmad Hanif Abqari",
    workTogether: "LET'S WORK TOGETHER",
  };
  const html = renderToStaticMarkup(<TalkMiniForm labels={labels} />);

  // SSR escapes apostrophe as &#x27;
  assert.match(html, /LET&#x27;S TALK/);
  assert.match(html, /placeholder="Ahmad Hanif Abqari"/);
  // Desain baru: pill putih dengan lingkaran gelap + panah putih.
  assert.match(html, /bg-white/);
  assert.match(html, /bg-\[#444444\]/);
  assert.match(html, /focus-visible/);
  assert.match(html, /type="submit"/);
  assert.match(html, /LET&#x27;S WORK TOGETHER/);
  assert.doesNotMatch(html, /action=/);
});
