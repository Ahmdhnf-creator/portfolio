import "server-only";

import type { Prisma, Project, ProjectStatus } from "@/generated/prisma/client";
import { cacheTag } from "next/cache";

import { getAuthenticatedAdminUid, requireAdmin } from "../admin-authorization";
import { prisma } from "../db";
import { setProjectFeatured, MAX_FEATURED } from "../project-featured";
import {
  RepositoryNotFoundError,
  RepositoryValidationError,
  optionalTrimmed,
  requireBoolean,
  requiredTrimmed,
} from "../repository-validation";
import { PUBLIC_PROJECT_CACHE_TAG, revalidateProjects } from "../revalidation";
import type { AdminMutationOptions } from "./category-repository";

// Project repository (server-only; task 039 + task035/037). Server
// validation + DB `Restrict` + matching `categoryId/subCategoryId`;
// `Featured` hanya `setProjectFeatured` + `setProjectFeaturedAuthorized`
// race-safe + admin; rendered caller admin saja (`listAdminProjects` /
// `findAdminProject`, task 075/077); no search.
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
  featured?: boolean;
};

// Public query (task 040): only Published + Featured max3 + ordering +
// `categoryId`,`subCategoryId`,`createdAt`,`thumbnail`,`title`, etc.; no
// search. `categoryId` + `subCategoryId` matching enforced DB + repo
// writes; filters are independent AND; `undefined` = no filter + reset;
// `""` invalid. Return `category` + `subCategory` for card + modal +
// display kategori; one `thumbnail`, no extra image.
export type PublishedProject = Prisma.ProjectGetPayload<{
  include: { category: true; subCategory: true };
}>;
export type AdminProject = Prisma.ProjectGetPayload<{
  include: { category: true; subCategory: true };
}>;
export type PublishedProjectFilters = {
  categoryId?: string;
  subCategoryId?: string;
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

export async function listAdminProjects(): Promise<AdminProject[]> {
  await requireAdmin(getAuthenticatedAdminUid); // server check; all statuses.
  return prisma.project.findMany({
    include: { category: true, subCategory: true },
    orderBy: [{ createdAt: "desc" }],
  }); // no name search + no status filter.
}

export async function listArchivedAdminProjects(): Promise<AdminProject[]> {
  await requireAdmin(getAuthenticatedAdminUid); // server check; admin only.
  return prisma.project.findMany({
    where: { status: "Archived" },
    include: { category: true, subCategory: true },
    orderBy: [{ createdAt: "desc" }],
  }); // stays stored + hidden from public (Published-only public query).
}

export async function findAdminProject(
  id: string,
): Promise<AdminProject | null> {
  await requireAdmin(getAuthenticatedAdminUid); // server check; all statuses.
  if (typeof id !== "string") {
    throw new RepositoryValidationError("id wajib non-empty string.");
  }
  const trimmedId = id.trim();
  const normalizedId = trimmedId.toLowerCase();
  if (
    trimmedId === "" ||
    trimmedId === "[...]" ||
    normalizedId === "null" ||
    normalizedId === "unavailable"
  ) {
    throw new RepositoryValidationError("id wajib non-empty string.");
  }
  return prisma.project.findUnique({
    where: { id: trimmedId },
    include: { category: true, subCategory: true },
  });
}

function optionalFilterId(value: unknown, field: string): string | undefined {
  if (value === undefined) return undefined;
  return requiredTrimmed(value, field);
}

// Query publik task040. `status=Published` HARDCODED; tidak ada caller
// override. `featured` dulu then `createdAt` terbaru; query hasil konsisten
// di filter + reset; no rendered task051. `findMany` filters `categoryId`,
// `subCategoryId`. `take` tidak dipakai agar non-featured tetap return;
// output Featured dibatasi `MAX_FEATURED` (server invariant + query
// defense); no DB change + no silently `featured=false` + no auto-unfeature.
export async function listPublishedProjects(
  filters: PublishedProjectFilters = {},
): Promise<PublishedProject[]> {
  "use cache";
  cacheTag(PUBLIC_PROJECT_CACHE_TAG);

  if (!filters || typeof filters !== "object") {
    throw new RepositoryValidationError(
      "PublishedProjectFilters wajib object.",
    );
  }

  const categoryId = optionalFilterId(filters.categoryId, "categoryId");
  const subCategoryId = optionalFilterId(
    filters.subCategoryId,
    "subCategoryId",
  );

  const projects = await prisma.project.findMany({
    where: {
      status: "Published",
      ...(categoryId ? { categoryId } : {}),
      ...(subCategoryId ? { subCategoryId } : {}),
    },
    include: { category: true, subCategory: true },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  let featuredCount = 0;
  return projects.filter((project) => {
    if (!project.featured) return true;
    featuredCount++;
    return featuredCount <= MAX_FEATURED;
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

  if (!featured) {
    revalidateProjects(); // after success
    return created;
  }

  try {
    await setProjectFeatured(created.id, true);
  } catch (error) {
    // compensate partial create; preserve FeaturedLimit + invariant
    await prisma.project.delete({ where: { id: created.id } }).catch(() => {});
    throw error;
  }
  revalidateProjects(); // after success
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
  const featured =
    update.featured === undefined
      ? current.featured
      : requireBoolean(update.featured, "featured");

  await checkProjectReferences(categoryId, subCategoryId);

  const updated = await prisma.project.update({
    where: { id: trimmedId },
    data: {
      title,
      categoryId,
      subCategoryId,
      thumbnail,
      description,
      status,
      // no direct `featured`, no `id`, no timestamps; no status shortcuts.
    },
  });

  if (featured !== current.featured) {
    try {
      await setProjectFeatured(trimmedId, featured);
    } catch (error) {
      // Compensate partial update; preserve Featured limit + invariant.
      await prisma.project
        .update({
          where: { id: trimmedId },
          data: {
            title: current.title,
            categoryId: current.categoryId,
            subCategoryId: current.subCategoryId,
            thumbnail: current.thumbnail,
            description: current.description,
            status: current.status,
          },
        })
        .catch(() => {});
      throw error;
    }
    revalidateProjects(); // after success incl Featured change
    return findProjectOrThrow(trimmedId);
  }

  revalidateProjects(); // after success incl publish/archive/draft/restore
  return updated;
}

export async function deleteProject(
  id: string,
  { getAuthenticatedAdminUid }: AdminMutationOptions,
): Promise<ProjectRecord> {
  await requireAdmin(getAuthenticatedAdminUid);
  const trimmedId = requiredTrimmed(id, "id");
  await findProjectOrThrow(trimmedId);
  const deleted = await prisma.project.delete({ where: { id: trimmedId } }); // permanent
  revalidateProjects(); // after success
  return deleted;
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
  const updated = await findProjectOrThrow(trimmedId);
  revalidateProjects(); // after success Featured true/false
  return updated;
}
