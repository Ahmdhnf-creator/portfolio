import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  logoutAdmin,
  logoutAdminDevice,
  logoutAdminOtherSessions,
} from "@/app/[lang]/admin/logout/actions";
import { updateAdminName } from "@/app/[lang]/admin/profile/actions";
import {
  requestAdminEmailChange,
  syncAdminEmailFromSupabase,
} from "@/app/[lang]/admin/profile/email-actions";
import { changeAdminPassword } from "@/app/[lang]/admin/profile/password-actions";
import { uploadAdminPhoto } from "@/app/[lang]/admin/profile/photo-actions";
import { AdminChangePassword } from "@/components/AdminChangePassword";
import {
  AdminDeviceManagement,
  type AdminDeviceView,
} from "@/components/AdminDeviceManagement";
import { AdminProfileEmail } from "@/components/AdminProfileEmail";
import { AdminProfileName } from "@/components/AdminProfileName";
import { AdminProfilePhoto } from "@/components/AdminProfilePhoto";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { adminPageMetadata } from "@/i18n/metadata";
import { getAdminLanguage } from "@/lib/admin-language";
import {
  getAuthenticatedAdminUid,
  requireAdmin,
} from "@/lib/admin-authorization";
import { prisma } from "@/lib/db";
import { listAdminDeviceSessions } from "@/lib/repositories/admin-device-repository";

type PageParams = { params: Promise<{ lang: string }> };

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dictionary = await getDictionary(lang);
  return adminPageMetadata(dictionary.adminProfile.title);
}

export default async function AdminProfilePage({ params }: PageParams) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const renderLocale = await getAdminLanguage();
  await syncAdminEmailFromSupabase(); // verified email change + revoke others.
  const adminId = await requireAdmin(getAuthenticatedAdminUid);
  const [dictionary, admin] = await Promise.all([
    getDictionary(renderLocale),
    prisma.admin.findUnique({
      where: { id: adminId },
      select: { name: true, photo: true, email: true },
    }),
  ]);
  if (!admin) notFound();

  const renderedDevices: AdminDeviceView[] = (
    await listAdminDeviceSessions()
  ).map((device) => ({
    id: device.id,
    name: device.name,
    browser: device.browser,
    os: device.os,
    ip: device.ip,
    location: device.location,
    lastLoginAt: device.lastLoginAt,
    isActive: device.isActive,
    isCurrent: device.isCurrent,
    logoutAction: device.isCurrent
      ? logoutAdmin.bind(null, renderLocale)
      : logoutAdminDevice.bind(null, device.sessionId), // server closure; no session id rendered.
  }));

  async function submitAdminEmailChange(
    formData: FormData,
  ): Promise<{ ok: boolean; verificationSent?: boolean }> {
    "use server";
    return requestAdminEmailChange(formData, renderLocale);
  }

  return (
    <div className="flex flex-col gap-8">
      <AdminProfileName
        name={admin.name}
        labels={dictionary.adminProfile}
        action={updateAdminName}
        feedback={dictionary.adminFeedback}
      />
      <AdminProfileEmail
        email={admin.email}
        labels={dictionary.adminProfile}
        action={submitAdminEmailChange}
      />
      <AdminProfilePhoto
        photo={admin.photo}
        labels={dictionary.adminProfile}
        action={uploadAdminPhoto}
        feedback={dictionary.adminFeedback}
      />
      <AdminChangePassword
        labels={dictionary.adminPassword}
        action={changeAdminPassword}
      />
      <AdminDeviceManagement
        locale={renderLocale}
        labels={dictionary.adminDevices}
        devices={renderedDevices}
        logoutOtherAction={logoutAdminOtherSessions}
        feedback={dictionary.adminFeedback}
      />
    </div>
  );
}
