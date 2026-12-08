-- CreateEnum
CREATE TYPE "AdminTheme" AS ENUM ('light', 'dark');

-- CreateEnum
CREATE TYPE "AdminLanguage" AS ENUM ('id', 'en');

-- CreateTable
CREATE TABLE "Admin" (
    "id" TEXT NOT NULL,
    "authUid" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "photo" TEXT,
    "theme" "AdminTheme" NOT NULL DEFAULT 'light',
    "language" "AdminLanguage" NOT NULL DEFAULT 'en',

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Admin_authUid_key" ON "Admin"("authUid");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_email_key" ON "Admin"("email");
