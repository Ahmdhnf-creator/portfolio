// Provisioning satu Admin (task 057; PRD §3.2 + §7.1 + §15.2).
// Supabase Auth email + password; Prisma only `Admin`, no password in DB.
// Single admin app-level check; no registration + no multi-user.
// Secrets from server env only; no output/logging of password or tokens.
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";

function required(name: string): string {
  const value = process.env[name]?.trim() ?? "";
  if (value === "" || value === "[...]") {
    throw new Error(`${name} wajib diisi di server environment.`);
  }
  return value;
}

async function supabaseFetch<T>(path: string, init: RequestInit): Promise<T> {
  const supabaseUrl = required("SUPABASE_URL").replace(/\/$/, "");
  const serviceRoleKey = required("SUPABASE_SERVICE_ROLE_KEY");
  const response = await fetch(`${supabaseUrl}${path}`, {
    ...init,
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  if (!response.ok) {
    throw new Error(`Supabase Auth request failed (${response.status}).`);
  }
  return (await response.json()) as T;
}

const email = required("ADMIN_EMAIL").toLowerCase();
const password = required("ADMIN_PASSWORD"); // Supabase handles hashing + secrets.
const name = required("ADMIN_NAME");
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: required("DATABASE_URL") }),
});

let createdAuthUid: string | null = null;

try {
  const existingAdminCount = await prisma.admin.count();
  if (existingAdminCount > 0) {
    throw new Error("Single admin sudah ada; provisioning ditolak.");
  }

  const existingAuth = await supabaseFetch<{
    users?: Array<{ email?: string }>;
  }>("/auth/v1/admin/users?page=1&per_page=100", { method: "GET" });
  if (
    (existingAuth.users ?? []).some(
      (user) => user.email?.trim().toLowerCase() === email,
    )
  ) {
    throw new Error("Supabase Auth user sudah ada; provisioning ditolak.");
  }

  const createdAuth = await supabaseFetch<{ id?: string }>(
    "/auth/v1/admin/users",
    {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
      }),
    },
  );
  if (!createdAuth.id) throw new Error("Supabase Auth user id tidak tersedia.");
  createdAuthUid = createdAuth.id;

  await prisma.admin.create({
    data: {
      authUid: createdAuthUid,
      name,
      email,
      photo: null, // `[...]`, no invented asset.
      // `theme` + `language` use schema defaults.
    },
  });

  createdAuthUid = null; // provisioning + profile linked; keep Supabase user.
  console.log("Admin account + Prisma profile provisioned.");
} catch (error) {
  if (createdAuthUid) {
    await supabaseFetch<unknown>(`/auth/v1/admin/users/${createdAuthUid}`, {
      method: "DELETE",
    }).catch(() => undefined); // no auto-delete existing; only compensate created.
  }
  throw error;
} finally {
  await prisma.$disconnect();
}
