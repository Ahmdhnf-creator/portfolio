"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  runAdminMutation,
  type AdminFeedbackMessages,
} from "@/components/AdminFeedback";
import { useToast } from "@/components/ui";
import type { Locale } from "@/i18n/config";

export type AdminDeviceManagementLabels = {
  title: string;
  name: string;
  browser: string;
  os: string;
  ip: string;
  location: string;
  lastLoginAt: string;
  active: string;
  inactive: string;
  current: string;
  logout: string;
  logoutAllOther: string;
  noDevices: string;
  failed: string;
};

export type AdminDeviceView = {
  id: string;
  name: string;
  browser: string;
  os: string;
  ip: string | null;
  location: string | null;
  lastLoginAt: Date;
  isActive: boolean;
  isCurrent: boolean;
  logoutAction: () => Promise<unknown>;
};

function renderedValue(value: string | null): string | null {
  const trimmed = value?.trim() ?? "";
  if (trimmed === "" || trimmed === "[...]") return null;
  return trimmed;
}

function formatCreatedAt(value: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export function AdminDeviceManagement({
  locale,
  labels,
  devices,
  logoutOtherAction,
  feedback,
}: {
  locale: Locale;
  labels: AdminDeviceManagementLabels;
  devices: AdminDeviceView[];
  logoutOtherAction: () => Promise<unknown>;
  feedback: Pick<AdminFeedbackMessages, "success" | "failure">;
}) {
  const router = useRouter();
  const show = useToast().show;
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const hasOtherSessions = devices.some((device) => !device.isCurrent);

  async function run(key: string, action: () => Promise<unknown>) {
    if (busy) return;
    setBusy(key);
    setFailed(false);
    try {
      const ok = await runAdminMutation(action, show, feedback);
      setFailed(!ok); // rendered safe message only.
      if (ok) router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <section
      aria-labelledby="admin-devices-title"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h2
          id="admin-devices-title"
          className="text-h2 font-semibold text-ink dark:text-zinc-100"
        >
          {labels.title}
        </h2>
        <button
          type="button"
          disabled={!hasOtherSessions || busy !== null}
          aria-disabled={!hasOtherSessions || busy !== null}
          onClick={() => run("other", logoutOtherAction)}
          className="w-full rounded-full border border-zinc-300 px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 sm:w-auto dark:border-zinc-700 dark:text-zinc-100 dark:hover:border-zinc-400 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
        >
          {labels.logoutAllOther}
        </button>
      </div>

      {devices.length === 0 ? (
        <p className="rounded-2xl border border-zinc-200 p-5 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          {labels.noDevices}
        </p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {devices.map((device) => {
            const name = renderedValue(device.name);
            const browser = renderedValue(device.browser);
            const os = renderedValue(device.os);
            const ip = renderedValue(device.ip);
            const location = renderedValue(device.location);
            return (
              <li
                key={device.id}
                aria-current={device.isCurrent ? "true" : undefined}
                className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    {name ? (
                      <h3 className="font-semibold break-words text-ink dark:text-zinc-100">
                        <span className="sr-only">{labels.name}: </span>
                        {name}
                      </h3>
                    ) : null}
                    <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                      {device.isActive ? labels.active : labels.inactive}
                      {device.isCurrent ? ` · ${labels.current}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy !== null}
                    aria-disabled={busy !== null}
                    onClick={() => run(device.id, device.logoutAction)}
                    className="w-full rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 sm:w-auto dark:border-zinc-700 dark:text-zinc-100 dark:hover:border-zinc-400 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
                  >
                    {labels.logout}
                  </button>
                </div>
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  {browser ? (
                    <div>
                      <dt className="text-zinc-600 dark:text-zinc-400">
                        {labels.browser}
                      </dt>
                      <dd className="mt-1 break-words text-ink dark:text-zinc-100">
                        {browser}
                      </dd>
                    </div>
                  ) : null}
                  {os ? (
                    <div>
                      <dt className="text-zinc-600 dark:text-zinc-400">
                        {labels.os}
                      </dt>
                      <dd className="mt-1 break-words text-ink dark:text-zinc-100">
                        {os}
                      </dd>
                    </div>
                  ) : null}
                  {ip ? (
                    <div>
                      <dt className="text-zinc-600 dark:text-zinc-400">
                        {labels.ip}
                      </dt>
                      <dd className="mt-1 break-all text-ink dark:text-zinc-100">
                        {ip}
                      </dd>
                    </div>
                  ) : null}
                  {location ? (
                    <div>
                      <dt className="text-zinc-600 dark:text-zinc-400">
                        {labels.location}
                      </dt>
                      <dd className="mt-1 break-words text-ink dark:text-zinc-100">
                        {location}
                      </dd>
                    </div>
                  ) : null}
                  <div className="sm:col-span-2">
                    <dt className="text-zinc-600 dark:text-zinc-400">
                      {labels.lastLoginAt}
                    </dt>
                    <dd className="mt-1 text-ink dark:text-zinc-100">
                      <time dateTime={device.lastLoginAt.toISOString()}>
                        {formatCreatedAt(device.lastLoginAt, locale)}
                      </time>
                    </dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
      )}
      {failed ? (
        <p
          id="admin-devices-error"
          role="alert"
          className="text-sm text-red-700 dark:text-red-400"
        >
          {labels.failed}
        </p>
      ) : null}
    </section>
  );
}
