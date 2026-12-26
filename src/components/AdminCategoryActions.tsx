"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  ADMIN_FEEDBACK_DURATION_MS,
  runAdminMutation,
  type AdminFeedbackMessages,
} from "@/components/AdminFeedback";
import {
  Button,
  ConfirmDialog,
  FormField,
  Input,
  Select,
  useToast,
} from "@/components/ui";

export type AdminCategoryActionsLabels = {
  name: string;
  createSubmit: string;
  save: string;
  delete: string;
  dialog: {
    title: string;
    message: string;
    cancel: string;
    confirm: string;
  };
  subCategoryName: string;
  createSubCategory: string;
  moveSubCategory: string;
  subCategoryDialog: {
    title: string;
    message: string;
    cancel: string;
    confirm: string;
  };
  errors: {
    nameRequired: string;
    subCategoryNameRequired: string;
  };
};

type Feedback = Pick<AdminFeedbackMessages, "success" | "failure">;

function validName(formData: FormData, message: string): string | null {
  const raw = formData.get("name");
  if (typeof raw !== "string") return message;
  const trimmed = raw.trim();
  const normalized = trimmed.toLowerCase();
  if (
    trimmed === "" ||
    trimmed === "[...]" ||
    normalized === "null" ||
    normalized === "unavailable"
  )
    return message;
  return null;
}

export function AdminCategoryCreate({
  labels,
  feedback,
  action,
}: {
  labels: AdminCategoryActionsLabels;
  feedback: Feedback;
  action: (formData: FormData) => Promise<{ ok: boolean }>;
}) {
  const [error, setError] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const show = useToast().show;

  return (
    <form
      noValidate
      className="flex w-full flex-col gap-3 sm:flex-row sm:items-end"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        const form = event.currentTarget;
        const formData = new FormData(form);
        const nameError = validName(formData, labels.errors.nameRequired);
        setError(nameError ?? undefined);
        if (nameError) {
          show({
            message: feedback.failure,
            tone: "error",
            durationMs: ADMIN_FEEDBACK_DURATION_MS,
          });
          return;
        }
        setBusy(true);
        try {
          const ok = await runAdminMutation(
            () => action(formData),
            show,
            feedback,
          );
          if (ok) {
            form.reset();
            setError(undefined);
            router.refresh();
          }
        } finally {
          setBusy(false);
        }
      }}
    >
      <FormField label={labels.name} required error={error}>
        <Input
          name="name"
          type="text"
          required
          invalid={Boolean(error)}
          aria-invalid={Boolean(error)}
        />
      </FormField>
      <Button type="submit" disabled={busy} className="w-full sm:w-auto">
        {labels.createSubmit}
      </Button>
    </form>
  );
}

export function AdminCategoryRename({
  categoryId,
  name,
  labels,
  feedback,
  action,
}: {
  categoryId: string;
  name: string;
  labels: AdminCategoryActionsLabels;
  feedback: Feedback;
  action: (categoryId: string, formData: FormData) => Promise<{ ok: boolean }>;
}) {
  const [error, setError] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const show = useToast().show;

  return (
    <form
      noValidate
      className="flex w-full flex-col gap-3 sm:flex-row sm:items-end"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        const formData = new FormData(event.currentTarget);
        const nameError = validName(formData, labels.errors.nameRequired);
        setError(nameError ?? undefined);
        if (nameError) {
          show({
            message: feedback.failure,
            tone: "error",
            durationMs: ADMIN_FEEDBACK_DURATION_MS,
          });
          return;
        }
        setBusy(true);
        try {
          const ok = await runAdminMutation(
            () => action(categoryId, formData),
            show,
            feedback,
          );
          if (ok) {
            setError(undefined);
            router.refresh();
          }
        } finally {
          setBusy(false);
        }
      }}
    >
      <FormField label={labels.name} required error={error}>
        <Input
          name="name"
          type="text"
          required
          defaultValue={name}
          invalid={Boolean(error)}
          aria-invalid={Boolean(error)}
        />
      </FormField>
      <Button type="submit" disabled={busy} className="w-full sm:w-auto">
        {labels.save}
      </Button>
    </form>
  );
}

export function AdminCategoryDelete({
  categoryId,
  labels,
  feedback,
  action,
}: {
  categoryId: string;
  labels: AdminCategoryActionsLabels;
  feedback: Feedback;
  action: (categoryId: string) => Promise<{ ok: boolean }>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const show = useToast().show;

  return (
    <>
      <Button
        type="button"
        variant="danger"
        onClick={() => setOpen(true)}
        className="w-full sm:w-auto"
      >
        {labels.delete}
      </Button>
      <ConfirmDialog
        open={open}
        tone="danger"
        busy={busy}
        title={labels.dialog.title}
        message={labels.dialog.message}
        confirmLabel={labels.dialog.confirm}
        cancelLabel={labels.dialog.cancel}
        onCancel={() => {
          if (!busy) setOpen(false);
        }}
        onConfirm={async () => {
          if (busy) return;
          setBusy(true);
          try {
            const ok = await runAdminMutation(
              () => action(categoryId),
              show,
              feedback,
            );
            if (ok) {
              setOpen(false);
              router.refresh();
            }
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
}

export function AdminSubCategoryCreate({
  categoryId,
  labels,
  feedback,
  action,
}: {
  categoryId: string;
  labels: AdminCategoryActionsLabels;
  feedback: Feedback;
  action: (categoryId: string, formData: FormData) => Promise<{ ok: boolean }>;
}) {
  const [error, setError] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const show = useToast().show;

  return (
    <form
      noValidate
      className="flex w-full flex-col gap-3 sm:flex-row sm:items-end"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        const form = event.currentTarget;
        const formData = new FormData(form);
        const nameError = validName(
          formData,
          labels.errors.subCategoryNameRequired,
        );
        setError(nameError ?? undefined);
        if (nameError) {
          show({
            message: feedback.failure,
            tone: "error",
            durationMs: ADMIN_FEEDBACK_DURATION_MS,
          });
          return;
        }
        setBusy(true);
        try {
          const ok = await runAdminMutation(
            () => action(categoryId, formData),
            show,
            feedback,
          );
          if (ok) {
            form.reset();
            setError(undefined);
            router.refresh();
          }
        } finally {
          setBusy(false);
        }
      }}
    >
      <FormField label={labels.subCategoryName} required error={error}>
        <Input
          name="name"
          type="text"
          required
          invalid={Boolean(error)}
          aria-invalid={Boolean(error)}
        />
      </FormField>
      <Button type="submit" disabled={busy} className="w-full sm:w-auto">
        {labels.createSubCategory}
      </Button>
    </form>
  );
}

export function AdminSubCategoryRename({
  subCategoryId,
  name,
  labels,
  feedback,
  action,
}: {
  subCategoryId: string;
  name: string;
  labels: AdminCategoryActionsLabels;
  feedback: Feedback;
  action: (
    subCategoryId: string,
    formData: FormData,
  ) => Promise<{ ok: boolean }>;
}) {
  const [error, setError] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const show = useToast().show;

  return (
    <form
      noValidate
      className="flex w-full flex-col gap-3 sm:flex-row sm:items-end"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        const formData = new FormData(event.currentTarget);
        const nameError = validName(
          formData,
          labels.errors.subCategoryNameRequired,
        );
        setError(nameError ?? undefined);
        if (nameError) {
          show({
            message: feedback.failure,
            tone: "error",
            durationMs: ADMIN_FEEDBACK_DURATION_MS,
          });
          return;
        }
        setBusy(true);
        try {
          const ok = await runAdminMutation(
            () => action(subCategoryId, formData),
            show,
            feedback,
          );
          if (ok) {
            setError(undefined);
            router.refresh();
          }
        } finally {
          setBusy(false);
        }
      }}
    >
      <FormField label={labels.subCategoryName} required error={error}>
        <Input
          name="name"
          type="text"
          required
          defaultValue={name}
          invalid={Boolean(error)}
          aria-invalid={Boolean(error)}
        />
      </FormField>
      <Button type="submit" disabled={busy} className="w-full sm:w-auto">
        {labels.save}
      </Button>
    </form>
  );
}

export function AdminSubCategoryDelete({
  subCategoryId,
  labels,
  feedback,
  action,
}: {
  subCategoryId: string;
  labels: AdminCategoryActionsLabels;
  feedback: Feedback;
  action: (subCategoryId: string) => Promise<{ ok: boolean }>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const show = useToast().show;

  return (
    <>
      <Button
        type="button"
        variant="danger"
        onClick={() => setOpen(true)}
        className="w-full sm:w-auto"
      >
        {labels.delete}
      </Button>
      <ConfirmDialog
        open={open}
        tone="danger"
        busy={busy}
        title={labels.subCategoryDialog.title}
        message={labels.subCategoryDialog.message}
        confirmLabel={labels.subCategoryDialog.confirm}
        cancelLabel={labels.subCategoryDialog.cancel}
        onCancel={() => {
          if (!busy) setOpen(false);
        }}
        onConfirm={async () => {
          if (busy) return;
          setBusy(true);
          try {
            const ok = await runAdminMutation(
              () => action(subCategoryId),
              show,
              feedback,
            );
            if (ok) {
              setOpen(false);
              router.refresh();
            }
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
}

export function AdminSubCategoryMove({
  subCategoryId,
  currentCategoryId,
  categories,
  labels,
  feedback,
  action,
}: {
  subCategoryId: string;
  currentCategoryId: string;
  categories: Array<{ id: string; name: string }>;
  labels: AdminCategoryActionsLabels;
  feedback: Feedback;
  action: (
    subCategoryId: string,
    targetCategoryId: string,
  ) => Promise<{ ok: boolean }>;
}) {
  const [currentCategory, setCurrentCategory] = useState(currentCategoryId);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const show = useToast().show;

  return (
    <Select
      aria-label={labels.moveSubCategory}
      value={currentCategory}
      disabled={busy}
      className="w-full sm:w-auto"
      onChange={async (event) => {
        const nextCategoryId = event.target.value;
        if (busy || nextCategoryId === currentCategory || nextCategoryId === "")
          return;
        const previousCategoryId = currentCategory;
        setCurrentCategory(nextCategoryId);
        setBusy(true);
        try {
          const ok = await runAdminMutation(
            () => action(subCategoryId, nextCategoryId),
            show,
            feedback,
          );
          if (ok) {
            router.refresh();
          } else {
            setCurrentCategory(previousCategoryId);
          }
        } finally {
          setBusy(false);
        }
      }}
    >
      {categories.map((category) => (
        <option key={category.id} value={category.id}>
          {category.name}
        </option>
      ))}
    </Select>
  );
}
