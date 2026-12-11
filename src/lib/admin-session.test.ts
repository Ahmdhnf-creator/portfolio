import assert from "node:assert/strict";
import test from "node:test";

import { sessionIdFromAccessToken } from "@/lib/admin-session";

function inMemoryJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256" })).toString(
    "base64url",
  );
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.not-a-real-signature`;
}

test("sessionIdFromAccessToken reads verified token session_id claim shape + rejects malformed", () => {
  assert.equal(
    sessionIdFromAccessToken(inMemoryJwt({ session_id: "session-id" })),
    "session-id",
  );
  assert.equal(sessionIdFromAccessToken(inMemoryJwt({ session_id: "" })), null);
  assert.equal(sessionIdFromAccessToken(inMemoryJwt({ session_id: 1 })), null);
  assert.equal(sessionIdFromAccessToken("not-a-jwt"), null);
  assert.equal(sessionIdFromAccessToken(""), null);
});
