import "server-only";

import { revalidatePath, revalidateTag } from "next/cache";

// Revalidation publik kategori + project (task 041 query + task042
// admin). Server-only. `expire:0` = tagged query fresh + no stale;
// `revalidatePath` Home Featured + Works + filter pages. No analytics,
// no restart, no rendered + no extra domains.
export const CATEGORY_CACHE_TAG = "category-tree";
export const PUBLIC_PROJECT_CACHE_TAG = "public-projects";

// Revalidation trigger `Category` + `SubCategory` admin mutation.
// Category rename + create + delete affects filter + perhaps project
// rendering + ordering query refresh. No project rendered claim.
export function revalidatePublicCategories(): void {
  revalidateTag(CATEGORY_CACHE_TAG, { expire: 0 });
  revalidateProjects();
}

// Project create/update/delete + status publish/archive/draft/restore +
// Featured + `categoryId` + `subCategoryId`. Called only after success;
// repo admin mutations `requireAdmin`. No caller from rendered public.
export function revalidateProjects(): void {
  revalidateTag(PUBLIC_PROJECT_CACHE_TAG, { expire: 0 });
  revalidatePath("/[lang]", "page");
  revalidatePath("/[lang]/works", "page");
  revalidatePath("/[lang]/admin", "page");
}
