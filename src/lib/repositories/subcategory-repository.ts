import "server-only";

import type { SubCategory } from "@/generated/prisma/client";

import { requireAdmin } from "../admin-authorization";
import { prisma } from "../db";
import {
  RepositoryNotFoundError,
  requiredTrimmed,
} from "../repository-validation";
import { revalidatePublicCategories } from "../revalidation";
import type { AdminMutationOptions } from "./category-repository";

// SubCategory repository (server-only; task 039 + task034/037). Dinamis;
// no hardcoded; `categoryId` reassignment preserved; DB composite FK +
// `Restrict` rejects inconsistent `Project` + no auto-move; no orphan.
// Server validation + Admin check + no revalidation in task039.
export type SubCategoryRecord = SubCategory;
export type SubCategoryUpdate = { name?: string; categoryId?: string };

export async function listSubCategories(
  categoryId?: string,
): Promise<SubCategoryRecord[]> {
  const filterCategoryId =
    categoryId === undefined
      ? undefined
      : requiredTrimmed(categoryId, "categoryId");
  return prisma.subCategory.findMany({
    where: filterCategoryId ? { categoryId: filterCategoryId } : undefined,
    orderBy: [{ name: "asc" }],
  });
}

export async function findSubCategory(
  id: string,
): Promise<SubCategoryRecord | null> {
  return prisma.subCategory.findUnique({
    where: { id: requiredTrimmed(id, "id") },
  });
}

export async function findSubCategoryOrThrow(
  id: string,
): Promise<SubCategoryRecord> {
  const trimmedId = requiredTrimmed(id, "id");
  const subCategory = await prisma.subCategory.findUnique({
    where: { id: trimmedId },
  });
  if (!subCategory) throw new RepositoryNotFoundError("SubCategory", trimmedId);
  return subCategory;
}

async function requireCategory(id: string): Promise<void> {
  const categoryId = requiredTrimmed(id, "categoryId");
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (!category) throw new RepositoryNotFoundError("Category", categoryId);
}

export async function createSubCategory(
  name: string,
  categoryId: string,
  { getAuthenticatedAdminUid }: AdminMutationOptions,
): Promise<SubCategoryRecord> {
  await requireAdmin(getAuthenticatedAdminUid);
  const trimmedName = requiredTrimmed(name, "name");
  const trimmedCategoryId = requiredTrimmed(categoryId, "categoryId");
  await requireCategory(trimmedCategoryId);
  const created = await prisma.subCategory.create({
    data: { name: trimmedName, categoryId: trimmedCategoryId },
  });
  revalidatePublicCategories(); // after success
  return created;
}

export async function updateSubCategory(
  id: string,
  update: SubCategoryUpdate,
  { getAuthenticatedAdminUid }: AdminMutationOptions,
): Promise<SubCategoryRecord> {
  await requireAdmin(getAuthenticatedAdminUid);
  const trimmedId = requiredTrimmed(id, "id");
  const current = await findSubCategoryOrThrow(trimmedId);

  const nextName =
    update.name === undefined
      ? current.name
      : requiredTrimmed(update.name, "name");
  const nextCategoryId =
    update.categoryId === undefined
      ? current.categoryId
      : requiredTrimmed(update.categoryId, "categoryId");

  if (nextCategoryId !== current.categoryId)
    await requireCategory(nextCategoryId);

  // On in-use move, PostgreSQL composite `ON UPDATE RESTRICT` rejects if
  // projects would become inconsistent; no auto `Cascade`, no auto-move.
  const updated = await prisma.subCategory.update({
    where: { id: trimmedId },
    data: { name: nextName, categoryId: nextCategoryId },
  });
  revalidatePublicCategories(); // after success
  return updated;
}

export async function deleteSubCategory(
  id: string,
  { getAuthenticatedAdminUid }: AdminMutationOptions,
): Promise<SubCategoryRecord> {
  await requireAdmin(getAuthenticatedAdminUid);
  const trimmedId = requiredTrimmed(id, "id");
  await findSubCategoryOrThrow(trimmedId);
  // `Restrict` if projects use it; empty only; no silently `SET NULL`.
  const deleted = await prisma.subCategory.delete({ where: { id: trimmedId } });
  revalidatePublicCategories(); // after success
  return deleted;
}
