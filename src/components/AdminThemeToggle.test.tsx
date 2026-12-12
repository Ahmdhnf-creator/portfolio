import assert from "node:assert/strict";
import test from "node:test";

import { renderToStaticMarkup } from "react-dom/server";

import { ToastProvider } from "@/components/ui";

// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { mock } from "bun:test";

let refreshed = false;

mock.module("next/navigation", () => ({
  useRouter: () => ({
    refresh() {
      refreshed = true;
    },
  }),
}));

const { AdminThemeToggle } = await import("./AdminThemeToggle");

const labels = {
  label: "Theme",
  toggle: "Toggle theme",
  light: "Light",
  dark: "Dark",
};
const feedback = { success: "Success", failure: "Failure" };

function renderedThemeToggle(theme: "light" | "dark"): string {
  return renderToStaticMarkup(
    <ToastProvider closeLabel="Dismiss">
      <AdminThemeToggle theme={theme} labels={labels} feedback={feedback} />
    </ToastProvider>,
  );
}

test("admin theme toggle renders light + dark + saved state + keyboard + aria + responsive", () => {
  const light = renderedThemeToggle("light");
  const dark = renderedThemeToggle("dark");

  assert.match(light, /type="button"/);
  assert.match(light, /aria-pressed="false"/);
  assert.match(light, /aria-label="Toggle theme"/);
  assert.match(light, />Theme</);
  assert.match(light, />Light</);
  assert.match(light, /w-full/);
  assert.match(light, /focus-visible/);
  assert.match(light, /sm:w-auto/);
  assert.match(light, /dark:/);
  assert.doesNotMatch(light, /localStorage|sessionStorage/i);

  assert.match(dark, /aria-pressed="true"/);
  assert.match(dark, />Dark</);
  assert.equal(refreshed, false); // server rendering + no flash + no effect.
});
