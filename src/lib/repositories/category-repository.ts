import "server-only";

import type { Category } from "@/generated/prisma/client";

import {
  requireAdmin,
  type GetAuthenticatedAdminUid,
} from "../admin-authorization";
import { prisma } from "../db";
import {
  RepositoryNotFoundError,
  requiredTrimmed,
} from "../repository-validation";

// Category repository (server-only; task 039). Public reads + Admin-
// authorized mutations. Server validation + `Restrict` preserved; no
// rendered caller + no revalidation in task039. No hardcoded kategori.
export type CategoryRecord = Category;
export type AdminMutationOptions = {
  getAuthenticatedAdminUid: GetAuthenticatedAdminUid;
};

export async function listCategories(): Promise<CategoryRecord[]> {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
}

export async function findCategory(id: string): Promise<CategoryRecord | null> {
  return prisma.category.findUnique({
    where: { id: requiredTrimmed(id, "id") },
  });
}

export async function findCategoryOrThrow(id: string): Promise<CategoryRecord> {
  const trimmedId = requiredTrimmed(id, "id");
  const category = await prisma.category.findUnique({
    where: { id: trimmedId },
  });
  if (!category) throw new RepositoryNotFoundError("Category", trimmedId);
  return category;
}

export async function createCategory(
  name: string,
  { getAuthenticatedAdminUid }: AdminMutationOptions,
): Promise<CategoryRecord> {
  await requireAdmin(getAuthenticatedAdminUid);
  return prisma.category.create({
    data: { name: requiredTrimmed(name, "name") },
  });
}

export async function updateCategory(
  id: string,
  name: string,
  { getAuthenticatedAdminUid }: AdminMutationOptions,
): Promise<CategoryRecord> {
  await requireAdmin(getAuthenticatedAdminUid);
  const trimmedId = requiredTrimmed(id, "id");
  await findCategoryOrThrow(trimmedId);
  return prisma.category.update({
    where: { id: trimmedId },
    data: { name: requiredTrimmed(name, "name") },
  });
}

export async function deleteCategory(
  id: string,
  { getAuthenticatedAdminUid }: AdminMutationOptions,
): Promise<CategoryRecord> {
  await requireAdmin(getAuthenticatedAdminUid);
  const trimmedId = requiredTrimmed(id, "id");
  await findCategoryOrThrow(trimmedId);
  // `Restrict`: FK rejects if SubCategory or Project still uses it;
  // repository doesn't catch + silently auto-move/auto-delete; no orphan.
  return prisma.category.delete({ where: { id: trimmedId } });
}
