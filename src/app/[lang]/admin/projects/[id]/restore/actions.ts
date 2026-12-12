"use server";

import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import {
  validProjectId,
  type ProjectCreateStatus,
} from "@/lib/create-project-validation";
import {
  findAdminProject,
  updateProject,
} from "@/lib/repositories/project-repository";

const RESTORE_STATUSES = ["Draft", "Published"] as const;

export async function restoreArchivedProjectAction(
  projectId: string,
  targetStatus: string,
): Promise<{ ok: boolean }> {
  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const trimmedId = validProjectId(projectId);
    if (!trimmedId) return { ok: false };
    // Task 011: admin memilih Draft/Published secara eksplisit; tidak ada
    // status lain (Archived/Deleted/invalid ditolak).
    if (
      typeof targetStatus !== "string" ||
      !(RESTORE_STATUSES as readonly string[]).includes(targetStatus)
    )
      return { ok: false };

    const current = await findAdminProject(trimmedId);
    if (!current || current.status !== "Archived") return { ok: false };

    await updateProject(
      trimmedId,
      { status: targetStatus as ProjectCreateStatus },
      { getAuthenticatedAdminUid },
    ); // status-only; visibility follows new status; repo revalidates.

    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }
}
