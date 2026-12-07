import { notFound } from "next/navigation";

import { UiDemo } from "./ui-demo";

// Demo Storybook-lite (task 026) — HANYA untuk development: di production
// build route ini404 sehingga tidak menambah halaman produk (PRD §4).
export default function UiDemoPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <UiDemo />;
}
