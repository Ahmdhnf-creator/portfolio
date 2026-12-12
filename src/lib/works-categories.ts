// Tiga kategori utama halaman Works (revisi pemilik): Graphic Design,
// Web Development, UI Design — dicocokkan dinamis ke kategori DB
// (`listCategoryTree`) berdasarkan nama (en/id), bukan daftar statis.
// Kategori yang belum ada di DB tidak dirender sebagai data palsu.
export const WORKS_CATEGORY_ORDER = [
  "graphicDesign",
  "webDevelopment",
  "uiDesign",
] as const;

export type WorksCategoryKey = (typeof WORKS_CATEGORY_ORDER)[number];

const ALIASES: Record<WorksCategoryKey, string[]> = {
  graphicDesign: ["graphic design", "desain grafis", "desain grafik"],
  webDevelopment: ["web development", "pengembangan web"],
  uiDesign: ["ui design", "ui desain", "ui/ux design", "ui/ux"],
};

function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export type MatchedWorksCategories = Partial<
  Record<WorksCategoryKey, { id: string; name: string }>
>;

export function matchWorksCategories(
  categories: Array<{ id: string; name: string }>,
): MatchedWorksCategories {
  const matched: MatchedWorksCategories = {};
  for (const key of WORKS_CATEGORY_ORDER) {
    const aliases = ALIASES[key];
    const category = categories.find((candidate) =>
      aliases.includes(normalizeName(candidate.name)),
    );
    if (category) matched[key] = { id: category.id, name: category.name };
  }
  return matched;
}

export function selectWorksCategory(
  matched: MatchedWorksCategories,
  requestedCategoryId: string | undefined,
): WorksCategoryKey {
  if (requestedCategoryId) {
    for (const key of WORKS_CATEGORY_ORDER) {
      if (matched[key]?.id === requestedCategoryId) return key;
    }
  }
  for (const key of WORKS_CATEGORY_ORDER) {
    if (matched[key]) return key;
  }
  return "graphicDesign";
}
