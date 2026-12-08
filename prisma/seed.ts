// Seed kategori + subkategori AWAL (PRD §5.3 + §12.7; task 038).
// Data admin-managed + tidak dikunci: ini hanya insert AWAL; tidak ada
// update/delete existing + tidak reset. Repeatable no-duplicate:
// - Category match `name` existing -> reuse
// - SubCategory match `name + categoryId` existing -> reuse
// Tidak seed project (content task 096); no Admin; no extra category.
// Four kategori utama + contoh subkategori awal PRD; no invented data.
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";

type SeedCategory = {
  name: string;
  subCategories: readonly string[];
};

const SEED_CATEGORIES = [
  {
    name: "Graphic Design",
    subCategories: [
      "Logo",
      "Poster",
      "Social Media",
      "Lanyard",
      "ID Card",
      "Banner",
      "Apparel",
      "Packaging",
    ],
  },
  {
    name: "UI/UX Design",
    subCategories: [
      "Website Interface",
      "Mobile App",
      "Dashboard",
      "Wireframe",
      "Prototype",
    ],
  },
  {
    name: "Web Development",
    subCategories: [
      "Landing Page",
      "Company Profile",
      "Web Application",
      "E-Commerce",
    ],
  },
  {
    name: "App Development",
    subCategories: ["Android", "iOS", "Cross-Platform"],
  },
] as const satisfies readonly SeedCategory[];

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

let categoriesCreated = 0;
let categoriesReused = 0;
let subCategoriesCreated = 0;
let subCategoriesReused = 0;

for (const seedCategory of SEED_CATEGORIES) {
  let category = await prisma.category.findFirst({
    where: { name: seedCategory.name },
    select: { id: true },
  });

  if (category) {
    categoriesReused++;
  } else {
    category = await prisma.category.create({
      data: { name: seedCategory.name },
      select: { id: true },
    });
    categoriesCreated++;
  }

  for (const name of seedCategory.subCategories) {
    const existingSubCategory = await prisma.subCategory.findFirst({
      where: { name, categoryId: category.id },
      select: { id: true },
    });

    if (existingSubCategory) {
      subCategoriesReused++;
    } else {
      await prisma.subCategory.create({
        data: { name, categoryId: category.id },
        select: { id: true },
      });
      subCategoriesCreated++;
    }
  }
}

console.log(
  `Seed category + subcategory selesai: category ${categoriesCreated} created + ${categoriesReused} reused; subcategory ${subCategoriesCreated} created + ${subCategoriesReused} reused.`,
);
console.log(
  `Expected totals when clean: ${SEED_CATEGORIES.length} categories, ${SEED_CATEGORIES.reduce((total, category) => total + category.subCategories.length, 0)} subcategories.`,
);

await prisma.$disconnect();
