"use server";

import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import {
  validProjectId,
  validateCreateProjectFormData,
  type ProjectCreateStatus,
} from "@/lib/create-project-validation";
import {
  findAdminProject,
  updateProject,
} from "@/lib/repositories/project-repository";
import { deleteStoredThumbnail, uploadThumbnail } from "@/lib/upload-thumbnail";

function trimmed(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

export async function updateProjectAction(
  projectId: string,
  formData: FormData,
): Promise<{ ok: boolean }> {
  if (!(formData instanceof FormData)) return { ok: false };

  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const trimmedId = validProjectId(projectId);
    if (!trimmedId) return { ok: false };

    const errors = validateCreateProjectFormData(formData, {
      thumbnailRequired: false,
    }); // server validation before upload/update.
    if (Object.keys(errors).length > 0) return { ok: false };

    const current = await findAdminProject(trimmedId);
    if (!current) return { ok: false };

    const rawThumbnail = formData.get("thumbnail");
    const hasReplacement =
      rawThumbnail instanceof File &&
      !(rawThumbnail.size === 0 && (rawThumbnail.name ?? "").trim() === "");
    const uploadedThumbnail = hasReplacement
      ? await uploadThumbnail(rawThumbnail)
      : null;

    const rawSubCategoryId = formData.get("subCategoryId");
    const subCategoryId =
      typeof rawSubCategoryId === "string" && rawSubCategoryId.trim() !== ""
        ? rawSubCategoryId.trim()
        : null; // `subCategoryId=null`.

    await updateProject(
      trimmedId,
      {
        title: trimmed(formData, "title"),
        categoryId: trimmed(formData, "categoryId"),
        subCategoryId,
        ...(uploadedThumbnail ? { thumbnail: uploadedThumbnail.url } : {}),
        description: trimmed(formData, "description"),
        status: trimmed(formData, "status") as ProjectCreateStatus,
        featured: formData.get("featured") === "true",
      },
      { getAuthenticatedAdminUid }, // no client authUid/isAdmin/role/session/token.
    ); // repo revalidates public + compensates on Featured-limit failure.

    if (uploadedThumbnail) {
      await deleteStoredThumbnail(current.thumbnail); // best-effort old object cleanup.
    }

    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB/upload error output.
  }
}
