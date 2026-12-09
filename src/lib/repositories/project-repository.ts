import "server-only";

import type { Project, ProjectStatus } from "@/generated/prisma/client";

import { requireAdmin } from "../admin-authorization";
import { prisma } from "../db";
import { setProjectFeatured } from "../project-featured";
import {
  RepositoryNotFoundError,
  RepositoryValidationError,
  optionalTrimmed,
  requireBoolean,
  requiredTrimmed,
} from "../repository-validation";
import type { AdminMutationOptions } from "./category-repository";

// Project repository (server-only; task 039 + task035/037). Server
// validation + DB `Restrict` + matching `categoryId/subCategoryId`;
// `Featured` hanya `setProjectFeatured` + `setProjectFeaturedAuthorized`
// race-safe + admin; no rendered caller + no revalidation + no search.
export type ProjectRecord = Project;

export type ProjectCreate = {
  title: string;
  categoryId: string;
  subCategoryId?: string | null;
  thumbnail: string;
  description: string;
  status?: ProjectStatus;
  featured?: boolean;
};

export type ProjectUpdate = {
  title?: string;
  categoryId?: string;
  subCategoryId?: string | null;
  thumbnail?: string;
  description?: string;
  status?: ProjectStatus;
};

const PROJECT_STATUSES = ["Draft", "Published", "Archived"] as const;

function requireStatus(value: unknown): ProjectStatus {
  if (
    typeof value !== "string" ||
    !(PROJECT_STATUSES as readonly string[]).includes(value)
  ) {
    throw new RepositoryValidationError(
      "status harus Draft | Published | Archived.",
    );
  }
  return value as ProjectStatus;
}

async function checkProjectReferences(
  categoryId: string,
  subCategoryId: string | null,
): Promise<void> {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (!category) throw new RepositoryNotFoundError("Category", categoryId);

  if (!subCategoryId) return;

  const subCategory = await prisma.subCategory.findUnique({
    where: { id: subCategoryId },
    select: { id: true, categoryId: true },
  });
  if (!subCategory)
    throw new RepositoryNotFoundError("SubCategory", subCategoryId);
  if (subCategory.categoryId !== categoryId) {
    throw new RepositoryValidationError(
      "subCategoryId harus milik categoryId project.",
    );
  }
}

export async function listProjects(): Promise<ProjectRecord[]> {
  return prisma.project.findMany({
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });
}

export async function findProject(id: string): Promise<ProjectRecord | null> {
  return prisma.project.findUnique({
    where: { id: requiredTrimmed(id, "id") },
  });
}

export async function findProjectOrThrow(id: string): Promise<ProjectRecord> {
  const trimmedId = requiredTrimmed(id, "id");
  const project = await prisma.project.findUnique({ where: { id: trimmedId } });
  if (!project) throw new RepositoryNotFoundError("Project", trimmedId);
  return project;
}

export async function createProject(
  input: ProjectCreate,
  { getAuthenticatedAdminUid }: AdminMutationOptions,
): Promise<ProjectRecord> {
  await requireAdmin(getAuthenticatedAdminUid);
  if (!input || typeof input !== "object") {
    throw new RepositoryValidationError("ProjectCreate wajib object.");
  }

  const title = requiredTrimmed(input.title, "title");
  const categoryId = requiredTrimmed(input.categoryId, "categoryId");
  const thumbnail = requiredTrimmed(input.thumbnail, "thumbnail");
  const description = requiredTrimmed(input.description, "description");
  const rawSubCategoryId = optionalTrimmed(
    input.subCategoryId,
    "subCategoryId",
  );
  const subCategoryId = rawSubCategoryId ?? null;
  const status =
    input.status === undefined ? "Draft" : requireStatus(input.status);
  const featured =
    input.featured === undefined
      ? false
      : requireBoolean(input.featured, "featured");

  await checkProjectReferences(categoryId, subCategoryId);

  const created = await prisma.project.create({
    data: {
      title,
      categoryId,
      subCategoryId,
      thumbnail,
      description,
      status,
      featured: false, // Featured always goes through `setProjectFeatured`.
    },
  });

  if (!featured) return created;

  try {
    await setProjectFeatured(created.id, true);
  } catch (error) {
    // compensate partial create; preserve FeaturedLimit + invariant
    await prisma.project.delete({ where: { id: created.id } }).catch(() => {});
    throw error;
  }
  return findProjectOrThrow(created.id);
}

export async function updateProject(
  id: string,
  update: ProjectUpdate,
  { getAuthenticatedAdminUid }: AdminMutationOptions,
): Promise<ProjectRecord> {
  await requireAdmin(getAuthenticatedAdminUid);
  const trimmedId = requiredTrimmed(id, "id");
  const current = await findProjectOrThrow(trimmedId);
  if (!update || typeof update !== "object") {
    throw new RepositoryValidationError("ProjectUpdate wajib object.");
  }

  const title =
    update.title === undefined
      ? current.title
      : requiredTrimmed(update.title, "title");
  const categoryId =
    update.categoryId === undefined
      ? current.categoryId
      : requiredTrimmed(update.categoryId, "categoryId");
  const thumbnail =
    update.thumbnail === undefined
      ? current.thumbnail
      : requiredTrimmed(update.thumbnail, "thumbnail");
  const description =
    update.description === undefined
      ? current.description
      : requiredTrimmed(update.description, "description");
  const status =
    update.status === undefined ? current.status : requireStatus(update.status);

  const optionalSubCategoryId = optionalTrimmed(
    update.subCategoryId,
    "subCategoryId",
  );
  const subCategoryId =
    optionalSubCategoryId === undefined
      ? current.subCategoryId
      : optionalSubCategoryId;

  await checkProjectReferences(categoryId, subCategoryId);

  return prisma.project.update({
    where: { id: trimmedId },
    data: {
      title,
      categoryId,
      subCategoryId,
      thumbnail,
      description,
      status,
      // no `featured`, no `id`, no timestamps; no status shortcuts.
    },
  });
}

export async function deleteProject(
  id: string,
  { getAuthenticatedAdminUid }: AdminMutationOptions,
): Promise<ProjectRecord> {
  await requireAdmin(getAuthenticatedAdminUid);
  const trimmedId = requiredTrimmed(id, "id");
  await findProjectOrThrow(trimmedId);
  return prisma.project.delete({ where: { id: trimmedId } }); // permanent
}

export async function setProjectFeaturedAuthorized(
  id: string,
  featured: boolean,
  { getAuthenticatedAdminUid }: AdminMutationOptions,
): Promise<ProjectRecord> {
  await requireAdmin(getAuthenticatedAdminUid);
  const trimmedId = requiredTrimmed(id, "id");
  await findProjectOrThrow(trimmedId);
  await setProjectFeatured(trimmedId, requireBoolean(featured, "featured"));
  return findProjectOrThrow(trimmedId);
}
