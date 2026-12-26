import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { mock } from "bun:test";

let langParam: string | undefined = "id";

mock.module("next/navigation", () => ({
  useParams: () => ({ lang: langParam }),
}));

const { default: ErrorPage } = await import("./error");

test("forced error renders safe i18n fallback without leaking error detail (id + en + fallback)", () => {
  const secretError = new Error(
    "secret-db-detail postgres://user:pass@host/db",
  );
  Object.assign(secretError, { digest: "SECRET-DIGEST-123" });

  for (const [lang, title, message, retry] of [
    [
      "id",
      "Terjadi kesalahan",
      "Terjadi kesalahan tak terduga. Silakan coba lagi.",
      "Coba lagi",
    ],
    [
      "en",
      "Something went wrong",
      "An unexpected error occurred. Please try again.",
      "Try again",
    ],
    [
      undefined,
      "Something went wrong",
      "An unexpected error occurred. Please try again.",
      "Try again",
    ],
    [
      "xx",
      "Something went wrong",
      "An unexpected error occurred. Please try again.",
      "Try again",
    ],
  ] as const) {
    langParam = lang;
    const html = renderToStaticMarkup(
      <ErrorPage error={secretError} retry={() => {}} />,
    );

    assert.ok(html.includes(title));
    assert.ok(html.includes(message));
    assert.ok(html.includes(retry));
    assert.match(html, /<button/);
    assert.match(html, /type="button"/);
    assert.match(html, /focus-visible/);
    assert.match(html, /aria-labelledby="error-title"|role="alert"/);
    assert.doesNotMatch(
      html,
      /secret-db-detail|SECRET-DIGEST-123|postgres:\/\/|user:pass/i,
    );
    assert.doesNotMatch(
      html,
      /\[\.\.\.\]|test value|test leftover|printed secret/i,
    );
  }
});
