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
    "adminProjects.title",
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
    "language.label",
    "language.names.id",
    "language.names.en",
  ]) {
    assert.ok(enKeys.includes(key), `${key} missing en`);
    assert.ok(idKeys.includes(key), `${key} missing id`);
  }
});
