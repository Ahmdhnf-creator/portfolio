"use server";

import { saveAdminLanguage } from "@/lib/admin-language";

export async function setAdminLanguage(language: string): Promise<void> {
  await saveAdminLanguage(language);
}
