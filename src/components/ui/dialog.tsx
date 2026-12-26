"use client";

import { useEffect, useRef } from "react";

// Dialog konfirmasi generik — kontrak judul/pesan/tombol sesuai kriteria
// task 026: siap dipakai hapus project (§6.3) dan logout (§6.7) dengan
// kata PRD persis yang diteruskan pemanggil (i18n oleh pemanggil).
//
// Memakai <dialog> native + showModal(): modal keyboard-operable bawaan
// HTML (§9.3) — Escape memicu event `cancel`, sisa halaman inert (fokus
// terkunci di dialog), dan fokus kembali ke pemicu setelah ditutup.
type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  // "danger" = aksen merah terarah (§9.1) untuk aksi destruktif.
  tone?: "default" | "danger";
  // Menonaktifkan tombol konfirmasi selama aksi berjalan (mis. request
  // delete) — keputusan durasi/flow aksi ada di task masing-masing.
  busy?: boolean;
};

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  tone = "default",
  busy = false,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-message"
      onCancel={(event) => {
        // Escape: tutup lewat state pemanggil (bukan default close).
        event.preventDefault();
        if (!busy) onCancel();
      }}
      onClick={(event) => {
        // Klik backdrop = klik pada elemen <dialog> itu sendiri.
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-2xl border border-zinc-200 bg-surface p-6 shadow-2xl backdrop:bg-black/50 dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2
            id="confirm-dialog-title"
            className="text-base font-semibold text-ink dark:text-zinc-100"
          >
            {title}
          </h2>
          <p
            id="confirm-dialog-message"
            className="text-sm leading-6 text-zinc-600 dark:text-zinc-300"
          >
            {message}
          </p>
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-300 px-5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-100 dark:hover:border-zinc-400 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-medium text-white transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 ${
              tone === "danger"
                ? "bg-red-600 hover:bg-red-700 focus-visible:ring-red-600/30"
                : "bg-ink hover:bg-ink/90 focus-visible:ring-ink/25 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white dark:focus-visible:ring-zinc-100"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
