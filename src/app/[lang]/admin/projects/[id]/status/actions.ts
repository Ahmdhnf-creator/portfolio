"use server";

import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import {
  PROJECT_STATUSES,
  validProjectId,
  type ProjectCreateStatus,
} from "@/lib/create-project-validation";
import {
  findAdminProject,
  updateProject,
} from "@/lib/repositories/project-repository";

export async function setProjectStatusAction(
  projectId: string,
  status: string,
): Promise<{ ok: boolean }> {
  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const trimmedId = validProjectId(projectId);
    if (!trimmedId) return { ok: false };
    if (
      typeof status !== "string" ||
      !(PROJECT_STATUSES as readonly string[]).includes(status)
    )
      return { ok: false }; // only Draft | Published | Archived; no Deleted.

    const current = await findAdminProject(trimmedId);
    if (!current) return { ok: false };

    await updateProject(
      trimmedId,
      { status: status as ProjectCreateStatus },
      { getAuthenticatedAdminUid },
    ); // status-only: Featured untouched; repo revalidates public/admin.

    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }
}
