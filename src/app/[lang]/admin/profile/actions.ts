"use server";

import { revalidatePath } from "next/cache";

import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import { prisma } from "@/lib/db";

export async function updateAdminName(formData: FormData): Promise<void> {
  if (!(formData instanceof FormData)) throw new Error("Invalid form data.");
  const rawName = formData.get("name");
  if (typeof rawName !== "string") throw new Error("Name required.");
  const name = rawName.trim();
  if (name === "") throw new Error("Name required.");

  const adminId = await requireAdmin(getAuthenticatedAdminUid); // server check.
  await prisma.admin.update({
    where: { id: adminId },
    data: { name }, // only name; no client identity + no other profile fields.
  });

  revalidatePath("/[lang]/admin/profile", "page");
  revalidatePath("/[lang]/admin", "page");
}
