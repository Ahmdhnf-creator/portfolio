import "server-only";

import { Prisma } from "@/generated/prisma/client";

import { prisma } from "./db";

// Guard Featured maksimal empat (PRD §6.2 + §12.3; task 037; dinaikkan
// dari 3 ke 4 atas permintaan pemilik agar grid Works 2x2 penuh). Server-side
// race-safe: `Serializable`, hitung `featured` + update dalam transaction
// atomic, retry satu kali pada P2034 serialization conflict. No UI-only
// check. Semua caller yang mengubah `featured` harus memakai helper ini
// (repository/admin tasks berikutnya); `featured=false` tidak pernah
// menambah featured + tetap harus lewat server.
export const MAX_FEATURED = 4;

export class FeaturedLimitError extends Error {
  readonly maxFeatured = MAX_FEATURED;

  constructor() {
    super(`Featured maksimal ${MAX_FEATURED}; lepas satu featured dulu.`);
    this.name = "FeaturedLimitError";
  }
}

export class ProjectNotFoundError extends Error {
  constructor(projectId: string) {
    super(`Project tidak ditemukan: ${projectId}`);
    this.name = "ProjectNotFoundError";
  }
}

function isSerializationFailure(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;

  const candidate = error as {
    code?: unknown;
    kind?: unknown;
    name?: unknown;
    message?: unknown;
    originalCode?: unknown;
    originalMessage?: unknown;
    cause?: unknown;
  };
  const text = [candidate.message, candidate.originalMessage, candidate.kind]
    .filter((value): value is string => typeof value === "string")
    .join(" ");

  return (
    candidate.code === "P2034" ||
    candidate.code === "40001" ||
    candidate.originalCode === "40001" ||
    candidate.kind === "TransactionWriteConflict" ||
    candidate.name === "TransactionWriteConflict" ||
    /TransactionWriteConflict|could not serialize|serialization failure/i.test(
      text,
    ) ||
    (candidate.cause ? isSerializationFailure(candidate.cause) : false)
  );
}

async function attemptSetProjectFeatured(
  projectId: string,
  featured: boolean,
): Promise<void> {
  await prisma.$transaction(
    async (tx) => {
      const project = await tx.project.findUnique({
        where: { id: projectId },
        select: { id: true, featured: true },
      });
      if (!project) throw new ProjectNotFoundError(projectId);
      if (project.featured === featured) return; // idempotent + no extra count

      if (!featured) {
        await tx.project.update({
          where: { id: projectId },
          data: { featured: false },
        });
        return;
      }

      const featuredCount = await tx.project.count({
        where: { featured: true },
      });
      if (featuredCount >= MAX_FEATURED) throw new FeaturedLimitError();

      await tx.project.update({
        where: { id: projectId },
        data: { featured: true },
      });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}

export async function setProjectFeatured(
  projectId: string,
  featured: boolean,
): Promise<void> {
  if (typeof projectId !== "string" || projectId.trim() === "") {
    throw new TypeError("projectId wajib non-empty string.");
  }
  if (typeof featured !== "boolean") {
    throw new TypeError("featured wajib boolean.");
  }

  // PostgreSQL `40001`, Prisma `P2034`, adapter
  // `DriverAdapterError`/`TransactionWriteConflict`: serialization
  // conflict. Retry only once; guard di evaluasi ulang dari data terbaru;
  // second conflict naik.
  const trimmedProjectId = projectId.trim();
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await attemptSetProjectFeatured(trimmedProjectId, featured);
      return;
    } catch (error) {
      if (attempt === 0 && isSerializationFailure(error)) continue;
      throw error;
    }
  }
}
