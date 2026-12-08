#!/usr/bin/env node
// Satu perintah verifikasi (task 033; lint + format + typecheck + test +
// `prisma validate` + `prisma generate` + build + tidak ada shortcut;
// CI-ready). Runner: Bun + `bun test` (user/proyek); `npm run verify`
// shell wrapper also works when Bun tersedia. Scripts project tidak
// menghardcode hanya Bun untuk build/lint; test runner = Bun built-in.
import { spawnSync } from "node:child_process";
import process from "node:process";

const usingBun =
  Boolean(process.versions.bun) ||
  (process.env.npm_config_user_agent ?? "").includes("bun/");
const runner = usingBun ? "bun" : "npm";
const onWindows = process.platform === "win32";

function run(label, command, args) {
  console.log(`\n=== verify: ${label} ===`);
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: false, // args array; no shell concatenation + DEP0190 + injection
  });
  if (result.error) {
    console.error(`\n✗ ${label}: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`\n✗ ${label} failed (exit ${result.status ?? 1})`);
    process.exit(result.status ?? 1);
  }
}

function runScript(script) {
  // npm sets `npm_execpath` to npm-cli.js; spawn it with current Node,
  // not `npm.cmd` + shell (Windows EINVAL + DEP0190).
  if (runner === "npm" && process.env.npm_execpath) {
    run(script, process.execPath, [process.env.npm_execpath, "run", script]);
    return;
  }
  const command = runner === "npm" && onWindows ? "npm.cmd" : runner;
  run(script, command, ["run", script]);
}

function runPrisma(label, args) {
  // Prisma CLI terpasang project; no `npx`/`bunx` download fallback.
  if (usingBun) {
    // Bun: `bunx --bun prisma …` (Bun runtime, no Node shebang).
    run(label, "bunx", ["--bun", "prisma", ...args]);
    return;
  }
  // npm/Node: Prisma `bin` = node_modules/prisma/build/index.js;
  // `process.execPath` + shell=false.
  const prisma = "node_modules/prisma/build/index.js";
  run(label, process.execPath, [prisma, ...args]);
}

runScript("lint");
runScript("format:check");
runScript("typecheck");
run("test", "bun", ["test"]); // test runner bawaan Bun; no new dependency
runPrisma("prisma validate", ["validate"]);
runPrisma("prisma generate", ["generate"]);
runScript("build");

console.log("\n✓ verify complete");
