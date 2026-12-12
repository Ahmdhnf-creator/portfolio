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
