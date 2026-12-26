import "server-only";

import { getAuthenticatedAdminUid, requireAdmin } from "./admin-authorization";
import { prisma } from "./db";

export type AdminTheme = "light" | "dark";

export function isAdminTheme(value: string): value is AdminTheme {
  return value === "light" || value === "dark";
}

export async function getAdminTheme(): Promise<AdminTheme> {
  const adminId = await requireAdmin(getAuthenticatedAdminUid);
  const admin = await prisma.admin.findUnique({
    where: { id: adminId },
    select: { theme: true },
  });
  return admin?.theme === "dark" ? "dark" : "light";
}

export async function saveAdminTheme(theme: string): Promise<void> {
  if (!isAdminTheme(theme)) throw new Error("Unsupported admin theme.");
  const adminId = await requireAdmin(getAuthenticatedAdminUid);
  await prisma.admin.update({
    where: { id: adminId },
    data: { theme },
  });
}
