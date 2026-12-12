"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";

import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import { prisma } from "@/lib/db";

const ADMIN_PHOTO_BUCKET = "admin-photos";
const MAX_ADMIN_PHOTO_BYTES = 10 * 1024 * 1024;
const PHOTO_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

function readRequiredEnv(name: string): string {
  const value = process.env[name]?.trim() ?? "";
  return value === "[...]" ? "" : value;
}

export async function uploadAdminPhoto(formData: FormData): Promise<void> {
  if (!(formData instanceof FormData)) throw new Error("Invalid form data.");
  const photo = formData.get("photo");
  if (!(photo instanceof File) || photo.size === 0) {
    throw new Error("Photo required.");
  }
  if (photo.size > MAX_ADMIN_PHOTO_BYTES) {
    throw new Error("Photo too large.");
  }
  if (!(photo.type in PHOTO_TYPES)) throw new Error("Photo type rejected.");
  const extension = PHOTO_TYPES[photo.type as keyof typeof PHOTO_TYPES];

  const supabaseUrl = readRequiredEnv("SUPABASE_URL").replace(/\/$/, "");
  const serviceRoleKey = readRequiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  if (supabaseUrl === "" || serviceRoleKey === "") {
    throw new Error("Photo storage unavailable.");
  }

  const adminId = await requireAdmin(getAuthenticatedAdminUid); // server check.
  const objectPath = `${adminId}/${randomUUID()}.${extension}`;
  const encodedPath = objectPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  const bytes = Buffer.from(await photo.arrayBuffer());

  let uploadResponse: Response;
  try {
    uploadResponse = await fetch(
      `${supabaseUrl}/storage/v1/object/${ADMIN_PHOTO_BUCKET}/${encodedPath}`,
      {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": photo.type,
          "x-upsert": "false",
        },
        body: bytes,
        cache: "no-store",
      },
    );
  } catch {
    throw new Error("Photo upload failed."); // no raw provider error output.
  }
  if (!uploadResponse.ok) throw new Error("Photo upload failed.");

  try {
    await prisma.admin.update({
      where: { id: adminId },
      data: {
        photo: `${supabaseUrl}/storage/v1/object/public/${ADMIN_PHOTO_BUCKET}/${encodedPath}`,
      }, // only photo; no other profile fields.
    });
  } catch {
    throw new Error("Photo update failed.");
  }

  revalidatePath("/[lang]/admin/profile", "page");
  revalidatePath("/[lang]/admin", "page");
}
