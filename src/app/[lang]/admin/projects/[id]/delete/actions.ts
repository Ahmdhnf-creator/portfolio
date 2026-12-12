"use server";

import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import { validProjectId } from "@/lib/create-project-validation";
import {
  deleteProject,
  findAdminProject,
} from "@/lib/repositories/project-repository";
import { deleteStoredThumbnail } from "@/lib/upload-thumbnail";

export async function deleteProjectAction(
  projectId: string,
): Promise<{ ok: boolean }> {
  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const trimmedId = validProjectId(projectId);
    if (!trimmedId) return { ok: false };

    const current = await findAdminProject(trimmedId);
    if (!current) return { ok: false };

    // Hard delete (`Deleted` permanen, no Deleted status); frees Featured slot.
    await deleteProject(trimmedId, { getAuthenticatedAdminUid });
    await deleteStoredThumbnail(current.thumbnail); // best-effort; repo revalidated.

    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }
}
