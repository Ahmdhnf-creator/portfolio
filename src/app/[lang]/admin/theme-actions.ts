"use server";

import { saveAdminTheme } from "@/lib/admin-theme";

export async function setAdminTheme(theme: string): Promise<void> {
  await saveAdminTheme(theme);
}
