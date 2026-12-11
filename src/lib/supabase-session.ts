// Supabase Auth session verification (server + proxy; task 059).
// No Supabase SDK / no Prisma auth tables / no token output.
export const ADMIN_SESSION_COOKIE = "sb-admin-session";

export async function verifySupabaseAccessToken(
  accessToken: string,
): Promise<string | null> {
  const trimmedToken = accessToken.trim();
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/$/, "") ?? "";
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim() ?? "";
  if (trimmedToken === "" || supabaseUrl === "" || anonKey === "") return null;

  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${trimmedToken}`,
      },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const user = (await response.json()) as { id?: unknown };
    return typeof user.id === "string" && user.id.trim() !== ""
      ? user.id.trim()
      : null;
  } catch {
    return null; // invalid/expired session + provider error -> unauthenticated.
  }
}

export type SupabaseSessionTokens = {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
};

export type RevokeSupabaseSessionScope = "local" | "others";

export async function revokeSupabaseSession(
  accessToken: string,
  scope: RevokeSupabaseSessionScope = "local",
): Promise<boolean> {
  const trimmedToken = accessToken.trim();
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/$/, "") ?? "";
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim() ?? "";
  if (trimmedToken === "" || supabaseUrl === "" || anonKey === "") return false;

  try {
    const response = await fetch(
      `${supabaseUrl}/auth/v1/logout?scope=${scope}`,
      {
        method: "POST",
        headers: { apikey: anonKey, Authorization: `Bearer ${trimmedToken}` },
        cache: "no-store",
      },
    );
    return response.ok; // no raw provider error + no token output.
  } catch {
    return false;
  }
}

export async function refreshSupabaseSession(
  refreshToken: string,
): Promise<SupabaseSessionTokens | null> {
  const trimmedRefreshToken = refreshToken.trim();
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/$/, "") ?? "";
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim() ?? "";
  if (trimmedRefreshToken === "" || supabaseUrl === "" || anonKey === "") {
    return null;
  }

  try {
    const response = await fetch(
      `${supabaseUrl}/auth/v1/token?grant_type=refresh_token`,
      {
        method: "POST",
        headers: { apikey: anonKey, "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: trimmedRefreshToken }),
      },
    );
    if (!response.ok) return null;
    const session = (await response.json()) as {
      access_token?: unknown;
      refresh_token?: unknown;
      expires_in?: unknown;
    };
    if (
      typeof session.access_token !== "string" ||
      session.access_token === ""
    ) {
      return null;
    }
    return {
      accessToken: session.access_token,
      refreshToken:
        typeof session.refresh_token === "string" &&
        session.refresh_token !== ""
          ? session.refresh_token
          : trimmedRefreshToken,
      expiresIn:
        typeof session.expires_in === "number" &&
        Number.isFinite(session.expires_in) &&
        session.expires_in > 0
          ? Math.floor(session.expires_in)
          : 3600,
    };
  } catch {
    return null;
  }
}
