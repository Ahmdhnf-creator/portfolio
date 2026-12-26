import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

// Task 098 (§11): monitoring = built-in logging saja. Invariant:
// 1) tidak ada dependency analytics / error-reporting / logger eksternal;
// 2) satu-satunya `console.*` di kode aplikasi adalah boundary error.
const ALLOWED_DEPENDENCIES = [
  "@prisma/adapter-pg",
  "@prisma/client",
  "framer-motion",
  "next",
  "react",
  "react-dom",
  "server-only",
];

const ALLOWED_DEV_DEPENDENCIES = [
  "@tailwindcss/turbopack",
  "@types/node",
  "@types/react",
  "@types/react-dom",
  "dotenv",
  "eslint",
  "eslint-config-next",
  "eslint-config-prettier",
  "prettier",
  "prisma",
  "tailwindcss",
  "typescript",
];

test("098: no analytics / error-reporting / logger dependencies; stack deps unchanged", () => {
  const pkg = JSON.parse(
    readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
  ) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };

  assert.deepEqual(
    Object.keys(pkg.dependencies ?? {}).sort(),
    [...ALLOWED_DEPENDENCIES].sort(),
  );
  assert.deepEqual(
    Object.keys(pkg.devDependencies ?? {}).sort(),
    [...ALLOWED_DEV_DEPENDENCIES].sort(),
  );
});

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "generated") return [];
      return sourceFiles(path);
    }
    if (!/\.(ts|tsx)$/.test(entry.name)) return [];
    if (/\.(test)\.(ts|tsx)$/.test(entry.name)) return [];
    return [path];
  });
}

test("098: only console.* in app code is the error boundary console.error (built-in logging, no secret logging sites)", () => {
  const srcDir = fileURLToPath(new URL("../", import.meta.url));
  const callSites: string[] = [];

  for (const file of sourceFiles(srcDir)) {
    const text = readFileSync(file, "utf8");
    const lines = text.split("\n");
    lines.forEach((line) => {
      const match = line.match(/console\.(log|error|warn|info|debug)\s*\(/);
      if (match) {
        const relative = file
          .slice(srcDir.length)
          .replaceAll("\\", "/")
          .replace(/^\/+/, "");
        callSites.push(`${relative}:${match[1]}`);
      }
    });
  }

  assert.deepEqual(callSites, ["app/[lang]/error.tsx:error"]);
});
