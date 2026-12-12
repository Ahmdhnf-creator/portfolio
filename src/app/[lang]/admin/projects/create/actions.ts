"use server";

import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import {
  validateCreateProjectFormData,
  type ProjectCreateStatus,
} from "@/lib/create-project-validation";
import { createProject } from "@/lib/repositories/project-repository";
import { uploadThumbnail } from "@/lib/upload-thumbnail";

function trimmed(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

export async function createProjectAction(
  formData: FormData,
): Promise<{ ok: boolean }> {
  if (!(formData instanceof FormData)) return { ok: false };

  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const errors = validateCreateProjectFormData(formData); // server validation.
    if (Object.keys(errors).length > 0) return { ok: false };

    const thumbnail = formData.get("thumbnail");
    if (!(thumbnail instanceof File)) return { ok: false };

    const rawSubCategoryId = formData.get("subCategoryId");
    const subCategoryId =
      typeof rawSubCategoryId === "string" && rawSubCategoryId.trim() !== ""
        ? rawSubCategoryId.trim()
        : null; // `subCategoryId=null`.
    const status = trimmed(formData, "status") as ProjectCreateStatus;
    const uploadedThumbnail = await uploadThumbnail(thumbnail);

    await createProject(
      {
        title: trimmed(formData, "title"),
        categoryId: trimmed(formData, "categoryId"),
        subCategoryId,
        thumbnail: uploadedThumbnail.url, // Supabase Storage URL in Prisma.
        description: trimmed(formData, "description"),
        status, // Draft | Published | Archived.
        featured: formData.get("featured") === "true", // `Featured`.
      },
      { getAuthenticatedAdminUid }, // no client authUid/isAdmin/role/session/token.
    ); // `createProject` calls `revalidateProjects` task042 after success.

    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB/upload error output.
  }
}
