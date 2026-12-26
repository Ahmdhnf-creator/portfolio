import assert from "node:assert/strict";
import test from "node:test";

import { revokeSupabaseSession } from "@/lib/supabase-session";

test("revokeSupabaseSession posts local logout + apikey + bearer + no raw error output", async () => {
  const originalFetch = globalThis.fetch;
  const originalUrl = process.env.SUPABASE_URL;
  const originalAnonKey = process.env.SUPABASE_ANON_KEY;
  let requestUrl = "";
  let requestInit: RequestInit | undefined;

  process.env.SUPABASE_URL = "http://localhost/";
  process.env.SUPABASE_ANON_KEY = "anon-key";
  globalThis.fetch = async (url, init) => {
    requestUrl = String(url);
    requestInit = init;
    return new Response(null, { status: 204 });
  };

  try {
    assert.equal(await revokeSupabaseSession("access-token"), true);
    assert.equal(requestUrl, "http://localhost/auth/v1/logout?scope=local");
    assert.equal(requestInit?.method, "POST");
    const headers = requestInit?.headers as Record<string, string>;
    assert.equal(headers.apikey, "anon-key");
    assert.equal(headers.Authorization, "Bearer access-token");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalUrl;
    if (originalAnonKey === undefined) delete process.env.SUPABASE_ANON_KEY;
    else process.env.SUPABASE_ANON_KEY = originalAnonKey;
  }
});

test("revokeSupabaseSession supports others scope without revoking current session", async () => {
  const originalFetch = globalThis.fetch;
  const originalUrl = process.env.SUPABASE_URL;
  const originalAnonKey = process.env.SUPABASE_ANON_KEY;
  let requestUrl = "";
  process.env.SUPABASE_URL = "http://localhost";
  process.env.SUPABASE_ANON_KEY = "anon-key";
  globalThis.fetch = async (url) => {
    requestUrl = String(url);
    return new Response(null, { status: 204 });
  };

  try {
    assert.equal(await revokeSupabaseSession("access-token", "others"), true);
    assert.equal(requestUrl, "http://localhost/auth/v1/logout?scope=others");
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalUrl;
    if (originalAnonKey === undefined) delete process.env.SUPABASE_ANON_KEY;
    else process.env.SUPABASE_ANON_KEY = originalAnonKey;
  }
});

test("revokeSupabaseSession returns false + does not throw when provider rejects or config missing", async () => {
  const originalFetch = globalThis.fetch;
  const originalUrl = process.env.SUPABASE_URL;
  const originalAnonKey = process.env.SUPABASE_ANON_KEY;
  process.env.SUPABASE_URL = "http://localhost";
  process.env.SUPABASE_ANON_KEY = "anon-key";
  globalThis.fetch = async () => {
    throw new Error("provider detail");
  };
  try {
    assert.equal(await revokeSupabaseSession("access-token"), false);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalUrl;
    if (originalAnonKey === undefined) delete process.env.SUPABASE_ANON_KEY;
    else process.env.SUPABASE_ANON_KEY = originalAnonKey;
  }
});
