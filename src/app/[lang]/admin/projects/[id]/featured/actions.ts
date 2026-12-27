"use server";

import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import { validProjectId } from "@/lib/create-project-validation";
import {
  findAdminProject,
  setProjectFeaturedAuthorized,
} from "@/lib/repositories/project-repository";

export async function setProjectFeaturedAction(
  projectId: string,
  featured: boolean,
): Promise<{ ok: boolean }> {
  try {
    await requireAdmin(getAuthenticatedAdminUid); // server check.
    const trimmedId = validProjectId(projectId);
    if (!trimmedId) return { ok: false };
    if (typeof featured !== "boolean") return { ok: false };

    const current = await findAdminProject(trimmedId);
    if (!current) return { ok: false };
    // Hanya Published relevan untuk Featured; lepas slot selalu boleh.
    if (featured && current.status !== "Published") return { ok: false };

    await setProjectFeaturedAuthorized(trimmedId, featured, {
      getAuthenticatedAdminUid,
    }); // race-safe max 4 + revalidateProjects in repo.

    return { ok: true };
  } catch {
    return { ok: false }; // no raw provider/DB error output.
  }
}
