import "server-only";

import type { ProjectStatus } from "@/generated/prisma/client";

import {
  type GetAuthenticatedAdminUid,
  requireAdmin,
} from "../admin-authorization";
import { prisma } from "../db";

export type AdminRecentProject = {
  id: string;
  title: string;
  status: ProjectStatus;
  createdAt: Date;
};

export type AdminDashboardOverview = {
  totalProjects: number;
  published: number;
  draft: number;
  archived: number;
  recentProjects: AdminRecentProject[];
};

export async function getAdminDashboardOverview(
  getAuthenticatedAdminUid: GetAuthenticatedAdminUid,
): Promise<AdminDashboardOverview> {
  await requireAdmin(getAuthenticatedAdminUid); // server check; no client identity.

  const [totalProjects, published, draft, archived, recentProjects] =
    await Promise.all([
      prisma.project.count(),
      prisma.project.count({ where: { status: "Published" } }),
      prisma.project.count({ where: { status: "Draft" } }),
      prisma.project.count({ where: { status: "Archived" } }),
      prisma.project.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          status: true,
          createdAt: true,
        },
      }),
    ]);

  return { totalProjects, published, draft, archived, recentProjects };
}
