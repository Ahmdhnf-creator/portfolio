export function sessionIdFromAccessToken(accessToken: string): string | null {
  const encodedPayload = accessToken.trim().split(".")[1];
  if (!encodedPayload) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as { session_id?: unknown };
    return typeof payload.session_id === "string" &&
      payload.session_id.trim() !== ""
      ? payload.session_id.trim()
      : null;
  } catch {
    return null;
  }
}
