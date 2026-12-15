// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

mock.module("server-only", () => ({}));
mock.module("@/lib/db", () => ({
  prisma: {
    admin: {
      findFirst: async () => ({ email: "owner@test.local" }),
    },
  },
}));

const { sendInquiryEmail } = await import("./inquiry-email");

type FetchCall = { url: string; init: RequestInit };
let calls: FetchCall[] = [];
const originalFetch = globalThis.fetch;
const savedEnv = {
  key: process.env.RESEND_API_KEY,
  from: process.env.RESEND_FROM_EMAIL,
  url: process.env.RESEND_API_URL,
};

function restoreEnv() {
  const entries: Array<[string, string | undefined]> = [
    ["RESEND_API_KEY", savedEnv.key],
    ["RESEND_FROM_EMAIL", savedEnv.from],
    ["RESEND_API_URL", savedEnv.url],
  ];
  for (const [name, value] of entries) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
}

beforeEach(() => {
  calls = [];
  globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return { ok: true } as Response;
  }) as typeof fetch;
});

test("sendInquiryEmail posts to Resend when env complete (env-gated pattern)", async () => {
  try {
    process.env.RESEND_API_KEY = "rk-test";
    process.env.RESEND_FROM_EMAIL = "from@test.local";
    process.env.RESEND_API_URL = "https://resend.test";

    const ok = await sendInquiryEmail({
      to: "to@test.local",
      subject: "s",
      text: "t",
    });

    expect(ok).toBe(true);
    expect(calls.length).toBe(1);
    expect(calls[0].url).toBe("https://resend.test/emails");
    expect(calls[0].init.method).toBe("POST");
    const headers = calls[0].init.headers as Record<string, string>;
    expect(headers.Authorization).toBeTruthy();
    const body = JSON.parse(String(calls[0].init.body)) as Record<
      string,
      unknown
    >;
    expect(body.from).toBe("from@test.local");
    expect(body.to).toEqual(["to@test.local"]);
    expect(body.subject).toBe("s");
    expect(body.text).toBe("t");
  } finally {
    restoreEnv();
    globalThis.fetch = originalFetch;
  }
});

test("sendInquiryEmail threads visitor address as reply_to so owner can reply", async () => {
  try {
    process.env.RESEND_API_KEY = "rk-test";
    process.env.RESEND_FROM_EMAIL = "from@test.local";
    process.env.RESEND_API_URL = "https://resend.test";

    const ok = await sendInquiryEmail({
      to: "owner@test.local",
      subject: "s",
      text: "t",
      replyTo: "visitor@example.com",
    });

    expect(ok).toBe(true);
    expect(calls.length).toBe(1);
    const body = JSON.parse(String(calls[0].init.body)) as Record<
      string,
      unknown
    >;
    expect(body.reply_to).toBe("visitor@example.com");
  } finally {
    restoreEnv();
    globalThis.fetch = originalFetch;
  }
});

test("sendInquiryEmail returns false without fetch when RESEND_FROM_EMAIL missing", async () => {
  try {
    process.env.RESEND_API_KEY = "rk-test";
    delete process.env.RESEND_FROM_EMAIL;
    process.env.RESEND_API_URL = "https://resend.test";

    const ok = await sendInquiryEmail({
      to: "to@test.local",
      subject: "s",
      text: "t",
    });

    expect(ok).toBe(false);
    expect(calls.length).toBe(0);
  } finally {
    restoreEnv();
    globalThis.fetch = originalFetch;
  }
});
