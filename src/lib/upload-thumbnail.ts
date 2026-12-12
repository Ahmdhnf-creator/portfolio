import "server-only";

import { randomUUID } from "node:crypto";

import { getAuthenticatedAdminUid, requireAdmin } from "./admin-authorization";
import {
  MAX_THUMBNAIL_BYTES,
  THUMBNAIL_TYPES,
} from "./create-project-validation";

const PROJECT_THUMBNAIL_BUCKET = "admin-photos";

export type UploadedThumbnail = { url: string; key: string };

function readRequiredEnv(name: string): string {
  const value = process.env[name]?.trim() ?? "";
  return value === "[...]" ? "" : value;
}

export async function uploadThumbnail(file: File): Promise<UploadedThumbnail> {
  if (!(file instanceof File) || file.size === 0)
    throw new Error("Thumbnail required.");
  if (file.size > MAX_THUMBNAIL_BYTES) throw new Error("Thumbnail too large.");
  if (!(file.type in THUMBNAIL_TYPES))
    throw new Error("Thumbnail type rejected.");
  const extension = THUMBNAIL_TYPES[file.type as keyof typeof THUMBNAIL_TYPES];

  const supabaseUrl = readRequiredEnv("SUPABASE_URL").replace(/\/$/, "");
  const serviceRoleKey = readRequiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  if (supabaseUrl === "" || serviceRoleKey === "") {
    throw new Error("Thumbnail storage unavailable.");
  }

  const adminId = await requireAdmin(getAuthenticatedAdminUid); // server check.
  const key = `projects/${adminId}/${randomUUID()}.${extension}`;
  const encodedKey = key
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  const bytes = Buffer.from(await file.arrayBuffer());

  let uploadResponse: Response;
  try {
    uploadResponse = await fetch(
      `${supabaseUrl}/storage/v1/object/${PROJECT_THUMBNAIL_BUCKET}/${encodedKey}`,
      {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": file.type,
          "x-upsert": "false",
        },
        body: bytes,
        cache: "no-store",
      },
    );
  } catch {
    throw new Error("Thumbnail upload failed."); // no raw provider error output.
  }
  if (!uploadResponse.ok) throw new Error("Thumbnail upload failed.");

  return {
    url: `${supabaseUrl}/storage/v1/object/public/${PROJECT_THUMBNAIL_BUCKET}/${encodedKey}`,
    key,
  };
}
