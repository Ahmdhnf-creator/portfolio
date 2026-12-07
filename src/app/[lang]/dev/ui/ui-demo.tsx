"use client";

import { useState } from "react";

import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  FormField,
  Input,
  Select,
  Switch,
  ToastProvider,
  useToast,
} from "@/components/ui";

function ToastSection() {
  const { show } = useToast();
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-ink">Toast</h2>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() =>
            show({
              message: "Project berhasil disimpan.",
              tone: "success",
              durationMs: 4000,
            })
          }
        >
          Show success
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            show({
              message: "Gagal menyimpan perubahan.",
              tone: "error",
              durationMs: 6000,
            })
          }
        >
          Show error
        </Button>
        <Button
          variant="ghost"
          onClick={() =>
            show({ message: "Informasi tanpa auto-dismiss.", tone: "info" })
          }
        >
          Show info (no auto-dismiss)
        </Button>
      </div>
    </section>
  );
}

export function UiDemo() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogBusy, setDialogBusy] = useState(false);
  const [featured, setFeatured] = useState(true);

  return (
    <ToastProvider closeLabel="Close">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 p-6 sm:p-10">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-ink">UI component demo</h1>
          <p className="text-sm text-muted">
            Development only — sistem komponen dasar (task 026).
          </p>
        </header>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-ink">Button</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button disabled>Disabled</Button>
            <Button size="sm">Small</Button>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-ink">Form field</h2>
          <FormField
            label="Project title"
            hint="Teks yang tampil di public website."
            required
          >
            <Input placeholder="Judul project" />
          </FormField>
          <FormField label="Category" error="Kategori wajib dipilih.">
            <Select defaultValue="">
              <option value="" disabled>
                Pilih kategori
              </option>
              <option value="web">Web</option>
              <option value="mobile">Mobile</option>
            </Select>
          </FormField>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-ink">Switch</h2>
          <Switch
            checked={featured}
            onCheckedChange={setFeatured}
            label="Featured"
          />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-ink">Badge</h2>
          <div className="flex flex-wrap gap-2">
            <Badge>Neutral</Badge>
            <Badge tone="success">Published</Badge>
            <Badge tone="warning">Draft</Badge>
            <Badge tone="danger">Deleted</Badge>
            <Badge tone="info">Info</Badge>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-ink">Card</h2>
          <Card>
            <p className="text-sm text-muted">
              Kartu kontainer dengan latar #FFFFFF dan border netral.
            </p>
          </Card>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-ink">ConfirmDialog</h2>
          <p className="text-sm text-muted">
            Kata dialog memakai wording persis PRD §6.3 (kontrak judul / pesan /
            tombol untuk task delete &amp; logout).
          </p>
          <div>
            <Button variant="danger" onClick={() => setDialogOpen(true)}>
              Buka dialog hapus
            </Button>
          </div>
          <ConfirmDialog
            open={dialogOpen}
            tone="danger"
            busy={dialogBusy}
            title="Hapus Project?"
            message="Apakah kamu yakin ingin menghapus project ini?"
            cancelLabel="Batal"
            confirmLabel="Hapus"
            onCancel={() => setDialogOpen(false)}
            onConfirm={() => {
              setDialogBusy(true);
              window.setTimeout(() => {
                setDialogBusy(false);
                setDialogOpen(false);
              }, 800);
            }}
          />
        </section>

        <ToastSection />
      </main>
    </ToastProvider>
  );
}
