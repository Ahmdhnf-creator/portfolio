"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

// Toast feedback (§12.8: aksi penting memberi umpan balik jelas; pola
// notifikasi task 012: toast sukses + toast error). Siap dipakai task 074
// — durasi konkret diatur di sana; tanpa `durationMs` toast bertahan
// sampai ditutup (tidak mengarang durasi di task ini).
export type ToastTone = "success" | "error" | "info";

export type ToastInput = {
  message: string;
  tone?: ToastTone;
  durationMs?: number;
};

type ToastItem = ToastInput & { id: number };

type ToastApi = {
  show: (toast: ToastInput) => void;
  dismiss: (id: number) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast harus dipakai di dalam <ToastProvider>");
  }
  return context;
}

const TONE_STYLES: Record<ToastTone, string> = {
  success: "border-green-200 bg-green-50 text-green-800",
  error: "border-red-200 bg-red-50 text-red-800",
  info: "border-zinc-200 bg-surface text-ink",
};

type ToastProviderProps = {
  children: ReactNode;
  // Label tombol tutup WAJIB dari pemanggil (i18n §8) — tidak ada teks
  // Inggris hardcoded di dalam komponen.
  closeLabel: string;
};

export function ToastProvider({ children, closeLabel }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback(
    (toast: ToastInput) => {
      const id = ++nextId.current;
      setToasts((current) => [...current, { ...toast, id }]);
      if (toast.durationMs !== undefined) {
        window.setTimeout(() => dismiss(id), toast.durationMs);
      }
    },
    [dismiss],
  );

  const api = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* Live region per toast (role=status/alert pada node yang disisipkan
          — pola standar pengumuman dinamis pembaca layar). */}
      <div className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-4 sm:items-end">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.tone === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${TONE_STYLES[toast.tone ?? "info"]}`}
          >
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              aria-label={closeLabel}
              onClick={() => dismiss(toast.id)}
              className="-m-1 rounded p-1 opacity-60 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-3.5 w-3.5"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
