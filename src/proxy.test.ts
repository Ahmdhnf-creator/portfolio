// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { expect, test } from "bun:test";

import { NextRequest } from "next/server";

import { proxy } from "./proxy";

function request(
  path: string,
  headers: Record<string, string> = {},
): InstanceType<typeof NextRequest> {
  return new NextRequest(`http://localhost${path}`, { headers });
}

test("090 audit: unauthenticated admin routes redirect to login (dashboard + nested)", async () => {
  for (const path of [
    "/en/admin",
    "/id/admin",
    "/en/admin/projects",
    "/en/admin/projects/create",
    "/en/admin/categories",
    "/en/admin/archive",
    "/en/admin/profile",
  ]) {
    const response = await proxy(request(path));
    expect(response.status).toBeGreaterThanOrEqual(300);
    expect(response.status).toBeLessThan(400);
    const location = response.headers.get("location") ?? "";
    expect(location).toContain("/admin/login");
    expect(location.startsWith("http://localhost/")).toBe(true);
  }
});

test("090 audit: public admin auth routes + public pages are not redirected", async () => {
  for (const path of [
    "/en/admin/login",
    "/en/admin/forgot-password",
    "/en/admin/reset-password",
    "/en/about",
    "/en/works",
    "/en",
  ]) {
    const response = await proxy(request(path));
    expect(response.headers.get("location")).toBeNull();
  }
});

test("090 audit: client-supplied x-auth-uid / x-admin-dashboard headers are stripped (tamper)", async () => {
  const response = await proxy(
    request("/en/about", {
      "x-auth-uid": "tampered-auth-id",
      "x-admin-dashboard": "true",
      cookie: "sb-admin-session=tampered-token",
    }),
  );
  expect(response.headers.get("location")).toBeNull();

  // NextResponse.next({ request }) carries overrides as x-middleware-request-*.
  const overrideKeys = [...response.headers.entries()]
    .filter(
      ([name]) =>
        name.toLowerCase().includes("x-auth-uid") ||
        name.toLowerCase().includes("x-admin-dashboard"),
    )
    .map(([name, value]) => `${name}=${value}`);
  for (const entry of overrideKeys) {
    expect(entry).not.toContain("tampered");
  }
  expect(response.headers.get("x-middleware-request-x-auth-uid")).toBeNull();
});
