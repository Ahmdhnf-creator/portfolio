-- DropForeignKey
ALTER TABLE "Project" DROP CONSTRAINT "Project_subCategoryId_fkey";

-- CreateIndex
CREATE INDEX "Project_status_categoryId_idx" ON "Project"("status", "categoryId");

-- CreateIndex
CREATE INDEX "Project_status_subCategoryId_idx" ON "Project"("status", "subCategoryId");

-- CreateIndex
CREATE UNIQUE INDEX "SubCategory_id_categoryId_key" ON "SubCategory"("id", "categoryId");

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_subCategoryId_categoryId_fkey" FOREIGN KEY ("subCategoryId", "categoryId") REFERENCES "SubCategory"("id", "categoryId") ON DELETE RESTRICT ON UPDATE RESTRICT;
