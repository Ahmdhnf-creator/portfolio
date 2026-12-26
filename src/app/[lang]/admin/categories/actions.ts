"use server";

import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import { validProjectId } from "@/lib/create-project-validation";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/lib/repositories/category-repository";
import {
  createSubCategory,
  deleteSubCategory,
  findSubCategory,
  updateSubCategory,
} from "@/lib/repositories/subcategory-repository";

function validName(formData: FormData): string | null {
  const raw = formData.get("name");
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  const normalized = trimmed.toLowerCase();
  if (
    trimmed === "" ||
    trimmed === "[...]" ||
    normalized === "null" ||
    normalized === "unavailable"
  )
    return null;
  return trimmed;
}

export async function createCategoryAction(
  formData: FormData,
): Promise<{ ok: boolean }> {
  if (!(formData instanceof FormData)) return { ok: false };
  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const name = validName(formData);
    if (!name) return { ok: false };
    await createCategory(name, { getAuthenticatedAdminUid }); // repo revalidates public.
    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }
}

export async function updateCategoryAction(
  categoryId: string,
  formData: FormData,
): Promise<{ ok: boolean }> {
  if (!(formData instanceof FormData)) return { ok: false };
  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const trimmedId = validProjectId(categoryId);
    if (!trimmedId) return { ok: false };
    const name = validName(formData);
    if (!name) return { ok: false };
    await updateCategory(trimmedId, name, { getAuthenticatedAdminUid });
    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }
}

export async function deleteCategoryAction(
  categoryId: string,
): Promise<{ ok: boolean }> {
  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const trimmedId = validProjectId(categoryId);
    if (!trimmedId) return { ok: false };
    // `Restrict` in repo/DB rejects while subcategories/projects still use it.
    await deleteCategory(trimmedId, { getAuthenticatedAdminUid });
    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }
}

export async function createSubCategoryAction(
  categoryId: string,
  formData: FormData,
): Promise<{ ok: boolean }> {
  if (!(formData instanceof FormData)) return { ok: false };
  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const trimmedCategoryId = validProjectId(categoryId);
    if (!trimmedCategoryId) return { ok: false };
    const name = validName(formData);
    if (!name) return { ok: false };
    await createSubCategory(name, trimmedCategoryId, {
      getAuthenticatedAdminUid,
    }); // repo revalidates public categories + projects.
    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }
}

export async function updateSubCategoryAction(
  subCategoryId: string,
  formData: FormData,
): Promise<{ ok: boolean }> {
  if (!(formData instanceof FormData)) return { ok: false };
  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const trimmedId = validProjectId(subCategoryId);
    if (!trimmedId) return { ok: false };
    const name = validName(formData);
    if (!name) return { ok: false };
    // Rename only; parent category preserved (move is task 086).
    await updateSubCategory(trimmedId, { name }, { getAuthenticatedAdminUid });
    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }
}

export async function deleteSubCategoryAction(
  subCategoryId: string,
): Promise<{ ok: boolean }> {
  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const trimmedId = validProjectId(subCategoryId);
    if (!trimmedId) return { ok: false };
    // `Restrict` in repo/DB rejects while projects still use it.
    await deleteSubCategory(trimmedId, { getAuthenticatedAdminUid });
    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }
}

export async function moveSubCategoryAction(
  subCategoryId: string,
  targetCategoryId: string,
): Promise<{ ok: boolean }> {
  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const trimmedId = validProjectId(subCategoryId);
    const trimmedTargetId = validProjectId(targetCategoryId);
    if (!trimmedId || !trimmedTargetId) return { ok: false };

    const current = await findSubCategory(trimmedId);
    if (!current) return { ok: false };
    if (current.categoryId === trimmedTargetId) return { ok: true }; // no-op.

    // Move only (`categoryId`); name preserved. Composite FK `ON UPDATE
    // RESTRICT` rejects while projects still reference the old pair, so
    // related projects stay consistent (move projects first, task 010).
    await updateSubCategory(
      trimmedId,
      { categoryId: trimmedTargetId },
      { getAuthenticatedAdminUid },
    ); // repo revalidates public categories + projects (filter sync).
    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }
}
