import "server-only";

import { cacheTag } from "next/cache";
import type { Prisma, Category } from "@/generated/prisma/client";

import {
  requireAdmin,
  type GetAuthenticatedAdminUid,
} from "../admin-authorization";
import { prisma } from "../db";
import {
  RepositoryNotFoundError,
  requiredTrimmed,
} from "../repository-validation";
import {
  CATEGORY_CACHE_TAG,
  revalidatePublicCategories,
} from "../revalidation";

// Category repository (server-only; task 039). Public reads + Admin-
// authorized mutations. Server validation + `Restrict` preserved; no
// rendered caller + no revalidation in task039. No hardcoded kategori.
export type CategoryRecord = Category;
export type AdminMutationOptions = {
  getAuthenticatedAdminUid: GetAuthenticatedAdminUid;
};

// Kategori + subkategori dinamis source tunggal (task 041; PRD §5.3 +
// §6.4 + §12.7). No `active` field; no `[...]`; no hardcoded.
// `"use cache"` + `cacheTag`; admin trigger `revalidatePublicCategories`.
export { CATEGORY_CACHE_TAG } from "../revalidation";
export type CategoryTree = Prisma.CategoryGetPayload<{
  include: { subCategories: true };
}>;

export async function listCategories(): Promise<CategoryRecord[]> {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
}

export async function listCategoryTree(): Promise<CategoryTree[]> {
  "use cache";
  cacheTag(CATEGORY_CACHE_TAG);

  return prisma.category.findMany({
    include: { subCategories: { orderBy: { name: "asc" } } },
    orderBy: { name: "asc" },
  });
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
  const created = await prisma.category.create({
    data: { name: requiredTrimmed(name, "name") },
  });
  revalidatePublicCategories(); // after success
  return created;
}

export async function updateCategory(
  id: string,
  name: string,
  { getAuthenticatedAdminUid }: AdminMutationOptions,
): Promise<CategoryRecord> {
  await requireAdmin(getAuthenticatedAdminUid);
  const trimmedId = requiredTrimmed(id, "id");
  await findCategoryOrThrow(trimmedId);
  const updated = await prisma.category.update({
    where: { id: trimmedId },
    data: { name: requiredTrimmed(name, "name") },
  });
  revalidatePublicCategories(); // after success
  return updated;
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
  const deleted = await prisma.category.delete({ where: { id: trimmedId } });
  revalidatePublicCategories(); // after success
  return deleted;
}
