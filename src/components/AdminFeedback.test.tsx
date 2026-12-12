import assert from "node:assert/strict";
import test from "node:test";

import {
  ADMIN_FEEDBACK_DURATION_MS,
  runAdminMutation,
  type AdminFeedbackMessages,
} from "./AdminFeedback";

const messages = {
  success: "Success",
  failure: "Failure",
  dismiss: "Dismiss",
} satisfies AdminFeedbackMessages;

test("runAdminMutation shared success + failure + `rendered` safe + no raw error + concrete duration", async () => {
  const shown: unknown[] = [];

  assert.equal(
    await runAdminMutation(
      async () => ({ ok: true }),
      (toast) => shown.push(toast),
      messages,
    ),
    true,
  );
  assert.equal(
    await runAdminMutation(
      async () => ({ ok: false }),
      (toast) => shown.push(toast),
      messages,
    ),
    false,
  );
  assert.equal(
    await runAdminMutation(
      async () => {
        throw new Error("raw secret");
      },
      (toast) => shown.push(toast),
      messages,
    ),
    false,
  );

  assert.deepEqual(shown, [
    {
      message: "Success",
      tone: "success",
      durationMs: ADMIN_FEEDBACK_DURATION_MS,
    },
    {
      message: "Failure",
      tone: "error",
      durationMs: ADMIN_FEEDBACK_DURATION_MS,
    },
    {
      message: "Failure",
      tone: "error",
      durationMs: ADMIN_FEEDBACK_DURATION_MS,
    },
  ]);
  assert.equal(ADMIN_FEEDBACK_DURATION_MS, 5000);
  assert.doesNotMatch(JSON.stringify(shown), /raw secret|rendered|test value/i);
});
