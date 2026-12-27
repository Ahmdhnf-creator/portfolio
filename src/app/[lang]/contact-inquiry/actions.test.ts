// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { beforeEach, expect, mock, test } from "bun:test";

let recipient: string | null = "owner@test.local";
let sendResult = true;
let sent: Array<{
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}> = [];

mock.module("server-only", () => ({}));
mock.module("@/lib/inquiry-email", () => ({
  getInquiryRecipient: async () => recipient,
  sendInquiryEmail: async (input: {
    to: string;
    subject: string;
    text: string;
    replyTo?: string;
  }) => {
    sent.push(input);
    return sendResult;
  },
}));

const { submitInquiryAction } = await import("./actions");

function validFormData(overrides: Record<string, string> = {}): FormData {
  const formData = new FormData();
  const values: Record<string, string> = {
    locale: "en",
    name: "Jane Doe",
    email: "jane@example.com",
    message: "A project about a new portfolio site.",
    projectType: "Graphic Design",
    website: "",
    ...overrides,
  };
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  return formData;
}

beforeEach(() => {
  recipient = "owner@test.local";
  sendResult = true;
  sent = [];
});

test("valid inquiry sends once to admin recipient with sender name in subject", async () => {
  const result = await submitInquiryAction(validFormData());

  expect(result).toEqual({ ok: true });
  expect(sent.length).toBe(1);
  expect(sent[0].to).toBe("owner@test.local");
  expect(sent[0].subject).toContain("Jane Doe");
  expect(sent[0].text).toContain("A project about a new portfolio site.");
});

test("invalid email rejected without sending", async () => {
  const result = await submitInquiryAction(
    validFormData({ email: "not-an-email" }),
  );

  expect(result).toEqual({ ok: false });
  expect(sent.length).toBe(0);
});

test("short message rejected without sending", async () => {
  const result = await submitInquiryAction(validFormData({ message: "short" }));

  expect(result).toEqual({ ok: false });
  expect(sent.length).toBe(0);
});

test("honeypot filled returns ok without sending", async () => {
  const result = await submitInquiryAction(validFormData({ website: "spam" }));

  expect(result).toEqual({ ok: true });
  expect(sent.length).toBe(0);
});

test("null recipient returns ok false without sending", async () => {
  recipient = null;

  const result = await submitInquiryAction(validFormData());

  expect(result).toEqual({ ok: false });
  expect(sent.length).toBe(0);
});

test("valid inquiry threads visitor email as replyTo", async () => {
  const result = await submitInquiryAction(validFormData());

  expect(result).toEqual({ ok: true });
  expect(sent.length).toBe(1);
  expect(sent[0].replyTo).toBe("jane@example.com");
});

test("name with CRLF cannot inject headers via subject", async () => {
  const result = await submitInquiryAction(
    validFormData({ name: "Jane\r\nBcc: victim@example.com" }),
  );

  expect(result).toEqual({ ok: true });
  expect(sent.length).toBe(1);
  expect(sent[0].subject).not.toContain("\r");
  expect(sent[0].subject).not.toContain("\n");
});

test("send failure returns bare { ok: false } with no raw error detail", async () => {
  sendResult = false;

  const result = await submitInquiryAction(validFormData());

  expect(result).toEqual({ ok: false });
  expect(Object.keys(result).length).toBe(1);
  expect(sent.length).toBe(1);
});
