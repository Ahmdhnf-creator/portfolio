import "server-only";

import { type Locale, defaultLocale, hasLocale } from "@/i18n/config";

import { getAuthenticatedAdminUid, requireAdmin } from "./admin-authorization";
import { prisma } from "./db";

export async function getAdminLanguage(): Promise<Locale> {
  const adminId = await requireAdmin(getAuthenticatedAdminUid);
  const admin = await prisma.admin.findUnique({
    where: { id: adminId },
    select: { language: true },
  });
  return admin?.language === "id" || admin?.language === "en"
    ? admin.language
    : defaultLocale;
}

export async function saveAdminLanguage(language: string): Promise<void> {
  if (!hasLocale(language)) throw new Error("Unsupported admin language.");
  const adminId = await requireAdmin(getAuthenticatedAdminUid);
  await prisma.admin.update({
    where: { id: adminId },
    data: { language },
  });
}
