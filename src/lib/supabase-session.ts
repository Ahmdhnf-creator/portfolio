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
