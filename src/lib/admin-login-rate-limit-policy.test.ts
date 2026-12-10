import assert from "node:assert/strict";
import test from "node:test";

import {
  ACCOUNT_LOCK_DURATION_MS,
  advanceFailedLoginAttempt,
  advanceIpRateWindow,
  FAILED_LOGIN_LOCK_THRESHOLD,
  FAILED_LOGIN_NOTIFICATION_THRESHOLD,
  IP_RATE_LIMIT,
  IP_RATE_WINDOW_MS,
  isIpAttemptAllowed,
  isLoginLocked,
  normalizeIpKey,
  normalizeLoginEmail,
  onLoginSucceeded,
} from "@/lib/admin-login-rate-limit-policy";

const NOW = new Date("2026-01-01T00:00:00.000Z");

test("third consecutive failed login triggers security notification", () => {
  const result = advanceFailedLoginAttempt(
    { consecutiveFailures: FAILED_LOGIN_NOTIFICATION_THRESHOLD - 1 },
    NOW,
  );

  assert.deepEqual(result, {
    consecutiveFailures: FAILED_LOGIN_NOTIFICATION_THRESHOLD,
    sendLoginFailed: true,
    sendAccountLock: false,
  });
});

test("fifth consecutive failed login locks for fifteen minutes", () => {
  const result = advanceFailedLoginAttempt(
    { consecutiveFailures: FAILED_LOGIN_LOCK_THRESHOLD - 1 },
    NOW,
  );

  assert.deepEqual(result, {
    consecutiveFailures: FAILED_LOGIN_LOCK_THRESHOLD,
    sendLoginFailed: false,
    sendAccountLock: true,
    lockedUntil: new Date(NOW.getTime() + ACCOUNT_LOCK_DURATION_MS),
  });
  assert.equal(ACCOUNT_LOCK_DURATION_MS, 15 * 60 * 1000);
});

test("consecutive failed login count resets after login succeeds", () => {
  assert.deepEqual(onLoginSucceeded(), { consecutiveFailures: 0 });
});

test("expired lock unlocks and next failed login starts at one", () => {
  const expiredLock = new Date(NOW.getTime() - 1);
  const result = advanceFailedLoginAttempt(
    {
      consecutiveFailures: FAILED_LOGIN_LOCK_THRESHOLD,
      lockedUntil: expiredLock,
    },
    NOW,
  );

  assert.deepEqual(result, {
    consecutiveFailures: 1,
    sendLoginFailed: false,
    sendAccountLock: false,
  });
  assert.equal(isLoginLocked(expiredLock, NOW), false);
});

test("active lock neither adds attempts nor extends lock", () => {
  const lockedUntil = new Date(NOW.getTime() + 60_000);
  const result = advanceFailedLoginAttempt(
    { consecutiveFailures: FAILED_LOGIN_LOCK_THRESHOLD, lockedUntil },
    NOW,
  );

  assert.deepEqual(result, {
    consecutiveFailures: FAILED_LOGIN_LOCK_THRESHOLD,
    sendLoginFailed: false,
    sendAccountLock: false,
    lockedUntil,
  });
  assert.equal(isLoginLocked(lockedUntil, NOW), true);
});

test("IP attempts are allowed only within the configured limit", () => {
  assert.equal(isIpAttemptAllowed(IP_RATE_LIMIT), true);
  assert.equal(isIpAttemptAllowed(IP_RATE_LIMIT + 1), false);
});

test("IP key uses trimmed lowercase IP or a shared unknown key", () => {
  assert.equal(normalizeIpKey(" 2001:DB8::1 "), "2001:db8::1");
  assert.equal(normalizeIpKey(""), "unknown");
  assert.equal(normalizeIpKey(null), "unknown");
});

test("account email is trimmed and lowercased", () => {
  assert.equal(
    normalizeLoginEmail(" Admin@Example.Invalid "),
    "admin@example.invalid",
  );
});

test("IP fixed window resets after expiry", () => {
  const windowStartedAt = new Date(NOW.getTime() - IP_RATE_WINDOW_MS);
  const result = advanceIpRateWindow(
    { windowStartedAt, attempts: IP_RATE_LIMIT },
    NOW,
  );

  assert.deepEqual(result, { windowStartedAt: NOW, attempts: 1 });
});
