import assert from "node:assert/strict";
import test from "node:test";

import en from "./messages/en.json";
import id from "./messages/id.json";

function keyPaths(value: unknown, prefix = ""): string[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return [prefix];
  }
  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

function leafValues(
  value: unknown,
  prefix = "",
): Array<{ path: string; value: string }> {
  if (typeof value === "string") return [{ path: prefix, value }];
  if (Array.isArray(value)) {
    return value.flatMap((child, index) =>
      leafValues(child, `${prefix}[${index}]`),
    );
  }
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) =>
    leafValues(child, prefix ? `${prefix}.${key}` : key),
  );
}

test("093+096: all id + en values non-empty; no bracket placeholder text remains in messages", () => {
  for (const messages of [en, id]) {
    const leaves = leafValues(messages);
    assert.ok(leaves.length > 0);
    assert.deepEqual(
      leaves
        .filter((leaf) => leaf.value.trim() === "")
        .map((leaf) => leaf.path),
      [],
    );
    assert.deepEqual(
      leaves
        .filter((leaf) => /^\[.*\]$/.test(leaf.value.trim()))
        .map((leaf) => leaf.path)
        .sort(),
      [],
    );
    assert.deepEqual(
      leaves
        .filter((leaf) => leaf.value.includes("[...]"))
        .map((leaf) => leaf.path)
        .sort(),
      [],
    );
  }
});

test("admin + shared rendered keys are complete id + en", () => {
  const enKeys = keyPaths(en).sort();
  const idKeys = keyPaths(id).sort();

  assert.deepEqual(idKeys, enKeys);
  for (const key of [
    "adminLogout.title",
    "adminLogout.message",
    "adminLogout.cancel",
    "adminLogout.logout",
    "adminSidebar.menu",
    "adminSidebar.dashboard",
    "adminSidebar.projects",
    "adminSidebar.categories",
    "adminSidebar.archive",
    "adminSidebar.viewPortfolio",
    "adminSidebar.logout",
    "adminTheme.label",
    "adminTheme.toggle",
    "adminTheme.light",
    "adminTheme.dark",
    "adminFeedback.success",
    "adminFeedback.failure",
    "adminFeedback.dismiss",
    "adminDashboard.title",
    "adminDashboard.totalProjects",
    "adminDashboard.published",
    "adminDashboard.draft",
    "adminDashboard.archived",
    "adminDashboard.recentProjects",
    "adminDashboard.noRecentProjects",
    "adminDashboard.statuses.Published",
    "adminDashboard.statuses.Draft",
    "adminDashboard.statuses.Archived",
    "adminCreateProject.title",
    "adminCreateProject.projectTitle",
    "adminCreateProject.category",
    "adminCreateProject.noCategory",
    "adminCreateProject.subCategory",
    "adminCreateProject.noSubCategory",
    "adminCreateProject.thumbnail",
    "adminCreateProject.thumbnailHint",
    "adminCreateProject.description",
    "adminCreateProject.status",
    "adminCreateProject.statuses.Draft",
    "adminCreateProject.statuses.Published",
    "adminCreateProject.statuses.Archived",
    "adminCreateProject.featured",
    "adminCreateProject.submit",
    "adminCreateProject.errors.titleRequired",
    "adminCreateProject.errors.categoryRequired",
    "adminCreateProject.errors.subCategoryInvalid",
    "adminCreateProject.errors.thumbnailRequired",
    "adminCreateProject.errors.thumbnailUnsupportedType",
    "adminCreateProject.errors.thumbnailTooLarge",
    "adminCreateProject.errors.thumbnailMultiple",
    "adminCreateProject.errors.thumbnailInvalid",
    "adminCreateProject.errors.descriptionRequired",
    "adminCreateProject.errors.statusRequired",
    "adminCreateProject.errors.statusInvalid",
    "adminEditProject.title",
    "adminEditProject.submit",
    "adminDeleteProject.action",
    "adminDeleteProject.title",
    "adminDeleteProject.message",
    "adminDeleteProject.cancel",
    "adminDeleteProject.confirm",
    "adminProjects.title",
    "adminProjects.create",
    "adminProjects.edit",
    "adminProjects.changeStatus",
    "adminProjects.name",
    "adminProjects.status",
    "adminProjects.category",
    "adminProjects.subCategory",
    "adminProjects.description",
    "adminProjects.createdAt",
    "adminProjects.updatedAt",
    "adminProjects.featured",
    "adminProjects.notFeatured",
    "adminProjects.noProjects",
    "adminProjects.statuses.Draft",
    "adminProjects.statuses.Published",
    "adminProjects.statuses.Archived",
    "adminCategories.title",
    "adminCategories.name",
    "adminCategories.createSubmit",
    "adminCategories.save",
    "adminCategories.delete",
    "adminCategories.subCategories",
    "adminCategories.noCategories",
    "adminCategories.noSubCategories",
    "adminCategories.dialog.title",
    "adminCategories.dialog.message",
    "adminCategories.dialog.cancel",
    "adminCategories.dialog.confirm",
    "adminCategories.errors.nameRequired",
    "adminCategories.errors.subCategoryNameRequired",
    "adminCategories.subCategoryName",
    "adminCategories.createSubCategory",
    "adminCategories.moveSubCategory",
    "adminCategories.subCategoryDialog.title",
    "adminCategories.subCategoryDialog.message",
    "adminCategories.subCategoryDialog.cancel",
    "adminCategories.subCategoryDialog.confirm",
    "adminArchive.title",
    "adminArchive.empty",
    "adminArchive.restore",
    "adminArchive.restoreStatus",
    "adminProfile.title",
    "adminProfile.name",
    "adminProfile.save",
    "adminProfile.photo",
    "adminProfile.photoAlt",
    "adminProfile.choosePhoto",
    "adminProfile.uploadPhoto",
    "adminProfile.email",
    "adminProfile.currentEmail",
    "adminProfile.newEmail",
    "adminProfile.requestVerification",
    "adminProfile.emailVerificationSent",
    "adminProfile.emailInvalid",
    "adminPassword.title",
    "adminPassword.currentPassword",
    "adminPassword.newPassword",
    "adminPassword.confirmPassword",
    "adminPassword.submit",
    "adminPassword.passwordUpdated",
    "adminPassword.currentPasswordIncorrect",
    "adminPassword.passwordMismatch",
    "adminPassword.passwordRequired",
    "adminPassword.passwordInvalid",
    "adminDevices.title",
    "adminDevices.name",
    "adminDevices.browser",
    "adminDevices.os",
    "adminDevices.ip",
    "adminDevices.location",
    "adminDevices.lastLoginAt",
    "adminDevices.active",
    "adminDevices.inactive",
    "adminDevices.current",
    "adminDevices.logout",
    "adminDevices.logoutAllOther",
    "adminDevices.noDevices",
    "adminDevices.failed",
    "adminLogin.title",
    "adminLogin.email",
    "adminLogin.password",
    "adminLogin.rememberMe",
    "adminLogin.forgotPassword",
    "adminLogin.submit",
    "adminLogin.otp",
    "adminLogin.otpSent",
    "adminLogin.otpSubmit",
    "adminForgotPassword.title",
    "adminForgotPassword.submit",
    "adminForgotPassword.sent",
    "adminForgotPassword.backToLogin",
    "adminResetPassword.title",
    "adminResetPassword.submit",
    "adminResetPassword.backToLogin",
    "works.categories.graphicDesign",
    "works.categories.webDevelopment",
    "works.categories.uiDesign",
    "works.categories.label",
    "works.categories.empty",
    "errorPage.title",
    "errorPage.message",
    "errorPage.retry",
    "nav.skipToContent",
    "adminSidebar.skipToContent",
    "language.label",
    "language.names.id",
    "language.names.en",
  ]) {
    assert.ok(enKeys.includes(key), `${key} missing en`);
    assert.ok(idKeys.includes(key), `${key} missing id`);
  }
});
