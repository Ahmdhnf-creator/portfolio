import assert from "node:assert/strict";
import test from "node:test";

const { listSocialChannels, isPlaceholder, SOCIAL_VALUES } =
  await import("./social-channels");

test("isPlaceholder returns true for placeholder, empty, false for real value", () => {
  assert.equal(isPlaceholder("[...]"), true);
  assert.equal(isPlaceholder(""), true);
  assert.equal(isPlaceholder("https://example.com"), false);
  assert.equal(isPlaceholder("mailto:test@example.com"), false);
});

test("listSocialChannels with default placeholder values returns empty array", () => {
  const labels = {
    email: "Email",
    whatsapp: "WhatsApp",
    instagram: "Instagram",
    github: "GitHub",
    linkedin: "LinkedIn",
    threads: "Threads",
  };
  const result = listSocialChannels(labels);
  assert.deepEqual(result, []);
});

test("listSocialChannels with injected values returns filtered channels in declaration order", () => {
  const labels = {
    email: "Email",
    whatsapp: "WhatsApp",
    instagram: "Instagram",
    github: "GitHub",
    linkedin: "LinkedIn",
    threads: "Threads",
  };
  const values = {
    ...SOCIAL_VALUES,
    email: "a@b.co",
    threads: "https://threads.net/@x",
  };
  const result = listSocialChannels(labels, values);
  assert.equal(result.length, 2);
  assert.equal(result[0].key, "email");
  assert.equal(result[0].href, "mailto:a@b.co");
  assert.equal(result[0].label, "Email");
  assert.equal(result[1].key, "threads");
  assert.equal(result[1].href, "https://threads.net/@x");
  assert.equal(result[1].label, "Threads");
});
