import "server-only";

import { prisma } from "./db";

// Server-side authorization repository boundary (task 039; PRD §12.2 +
// §7.5). `getAuthenticatedAdminUid` harus disediakan lapisan server auth
// (Supabase Auth task059 + check Admin task014/036); **client tidak
// pernah memasok `authUid`, `isAdmin`, `role`, `session`, token**.
//
// Belum ada `@supabase/supabase-js` + session verifier di repo; JANGAN
// menambah parallel auth. `getAuthenticatedAdminUid()` return `null`
// kalau session tidak valid; return `authUid` hanya setelah Supabase
// Auth session terverifikasi server-side. Lalu periksa satu Admin app
// profile `authUid`. No secret/token leaks.
export type GetAuthenticatedAdminUid = () => Promise<string | null>;

export class AdminAuthorizationError extends Error {
  constructor(message = "Admin server authorization required.") {
    super(message);
    this.name = "AdminAuthorizationError";
  }
}

export async function requireAdmin(
  getAuthenticatedAdminUid: GetAuthenticatedAdminUid,
): Promise<void> {
  if (typeof getAuthenticatedAdminUid !== "function") {
    throw new TypeError("getAuthenticatedAdminUid wajib server verifier.");
  }

  const authUid = await getAuthenticatedAdminUid();
  if (!authUid || typeof authUid !== "string" || authUid.trim() === "") {
    throw new AdminAuthorizationError();
  }

  const admin = await prisma.admin.findUnique({
    where: { authUid: authUid.trim() },
    select: { id: true },
  });
  if (!admin) throw new AdminAuthorizationError();
}
