import "server-only";

import { revalidatePath, revalidateTag } from "next/cache";

import { CATEGORY_CACHE_TAG } from "./repositories/category-repository";

// Revalidation kategori + subkategori dinamis (task 041; consumed by
// task042 admin mutation). Server-only. `expire:0` makes tagged query
// fresh; `revalidatePath` invalidates rendered `Works` filters under
// `[lang]`. No analytics + no restart + no rendered + no other domains.
export function revalidatePublicCategories(): void {
  revalidateTag(CATEGORY_CACHE_TAG, { expire: 0 });
  revalidatePath("/[lang]/works", "page");
}
