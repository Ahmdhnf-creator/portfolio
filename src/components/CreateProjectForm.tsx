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
  FormField,
  Input,
  Select,
  Switch,
  useToast,
} from "@/components/ui";
import {
  PROJECT_STATUSES,
  validateCreateProjectFormData,
  type CreateProjectField,
  type CreateProjectValidationErrors,
  type ProjectCreateStatus,
} from "@/lib/create-project-validation";

export type CreateProjectCategory = {
  id: string;
  name: string;
  subCategories: Array<{
    id: string;
    name: string;
    categoryId: string;
  }>;
};

export type CreateProjectFormLabels = {
  title: string;
  projectTitle: string;
  category: string;
  noCategory: string;
  subCategory: string;
  noSubCategory: string;
  thumbnail: string;
  thumbnailHint: string;
  description: string;
  status: string;
  statuses: Record<ProjectCreateStatus, string>;
  featured: string;
  submit: string;
  errors: {
    titleRequired: string;
    categoryRequired: string;
    subCategoryInvalid: string;
    thumbnailRequired: string;
    thumbnailUnsupportedType: string;
    thumbnailTooLarge: string;
    thumbnailMultiple: string;
    thumbnailInvalid: string;
    descriptionRequired: string;
    statusRequired: string;
    statusInvalid: string;
  };
};

function renderedValue(value: string | null): string | null {
  const trimmed = value?.trim() ?? "";
  const normalized = trimmed.toLowerCase();
  if (
    trimmed === "" ||
    trimmed === "[...]" ||
    normalized === "null" ||
    normalized === "unavailable"
  )
    return null;
  return trimmed;
}

export function subCategoriesForCategory(
  categories: CreateProjectCategory[],
  categoryId: string,
): CreateProjectCategory["subCategories"] {
  return (
    categories
      .find((category) => category.id === categoryId)
      ?.subCategories.filter(
        (subCategory) =>
          subCategory.categoryId === categoryId &&
          renderedValue(subCategory.id) &&
          renderedValue(subCategory.name),
      ) ?? []
  );
}

function fieldError(
  field: CreateProjectField,
  errors: CreateProjectValidationErrors,
  labels: CreateProjectFormLabels["errors"],
): string | undefined {
  const code = errors[field];
  if (!code) return undefined;

  if (field === "title") return labels.titleRequired;
  if (field === "categoryId") return labels.categoryRequired;
  if (field === "subCategoryId") return labels.subCategoryInvalid;
  if (field === "description") return labels.descriptionRequired;
  if (field === "status") {
    return code === "required" ? labels.statusRequired : labels.statusInvalid;
  }
  if (field === "thumbnail") {
    if (code === "required") return labels.thumbnailRequired;
    if (code === "unsupportedType") return labels.thumbnailUnsupportedType;
    if (code === "tooLarge") return labels.thumbnailTooLarge;
    if (code === "multiple") return labels.thumbnailMultiple;
    return labels.thumbnailInvalid;
  }
  return undefined;
}

export function CreateProjectForm({
  categories,
  labels,
  feedback,
  action,
}: {
  categories: CreateProjectCategory[];
  labels: CreateProjectFormLabels;
  feedback: Pick<AdminFeedbackMessages, "success" | "failure">;
  action: (formData: FormData) => Promise<{ ok: boolean }>;
}) {
  const [categoryId, setCategoryId] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [featured, setFeatured] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<CreateProjectValidationErrors>(
    {},
  );
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const show = useToast().show;

  const renderedCategories = categories.filter(
    (category) => renderedValue(category.id) && renderedValue(category.name),
  );
  const subCategories = subCategoriesForCategory(
    renderedCategories,
    categoryId,
  );

  return (
    <section
      aria-labelledby="admin-create-project-title"
      className="mx-auto flex w-full max-w-4xl flex-col gap-6"
    >
      <h1
        id="admin-create-project-title"
        className="text-h1 font-semibold text-ink dark:text-zinc-100"
      >
        {labels.title}
      </h1>

      <form
        noValidate
        className="flex w-full flex-col gap-5"
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy) return;
          const form = event.currentTarget;
          const formData = new FormData(form);
          const errors = validateCreateProjectFormData(formData);
          setFieldErrors(errors);
          if (Object.keys(errors).length > 0) {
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
              setCategoryId("");
              setSubCategoryId("");
              setFeatured(false);
              setFieldErrors({});
              router.refresh();
            }
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="grid w-full gap-4 lg:grid-cols-2">
          <FormField
            label={labels.projectTitle}
            required
            error={fieldError("title", fieldErrors, labels.errors)}
          >
            <Input
              name="title"
              type="text"
              required
              invalid={Boolean(fieldErrors.title)}
              aria-invalid={Boolean(fieldErrors.title)}
            />
          </FormField>

          <FormField
            label={labels.category}
            required
            error={fieldError("categoryId", fieldErrors, labels.errors)}
          >
            <Select
              name="categoryId"
              required
              value={categoryId}
              invalid={Boolean(fieldErrors.categoryId)}
              aria-invalid={Boolean(fieldErrors.categoryId)}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setSubCategoryId("");
              }}
            >
              <option value="">{labels.noCategory}</option>
              {renderedCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            label={labels.subCategory}
            error={fieldError("subCategoryId", fieldErrors, labels.errors)}
          >
            <Select
              name="subCategoryId"
              value={subCategoryId}
              invalid={Boolean(fieldErrors.subCategoryId)}
              aria-invalid={Boolean(fieldErrors.subCategoryId)}
              onChange={(event) => setSubCategoryId(event.target.value)}
            >
              <option value="">{labels.noSubCategory}</option>
              {subCategories.map((subCategory) => (
                <option key={subCategory.id} value={subCategory.id}>
                  {subCategory.name}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            label={labels.thumbnail}
            required
            hint={labels.thumbnailHint}
            error={fieldError("thumbnail", fieldErrors, labels.errors)}
          >
            <Input
              name="thumbnail"
              type="file"
              required
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              invalid={Boolean(fieldErrors.thumbnail)}
              aria-invalid={Boolean(fieldErrors.thumbnail)}
              className="file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-100 file:px-3 file:py-2 file:text-sm file:font-medium"
            />
          </FormField>

          <FormField
            label={labels.description}
            required
            error={fieldError("description", fieldErrors, labels.errors)}
          >
            <Input
              name="description"
              type="text"
              required
              invalid={Boolean(fieldErrors.description)}
              aria-invalid={Boolean(fieldErrors.description)}
            />
          </FormField>

          <FormField
            label={labels.status}
            required
            error={fieldError("status", fieldErrors, labels.errors)}
          >
            <Select
              name="status"
              required
              defaultValue="Draft"
              invalid={Boolean(fieldErrors.status)}
              aria-invalid={Boolean(fieldErrors.status)}
            >
              {PROJECT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {labels.statuses[status]}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Switch
            name="featured"
            value="true"
            checked={featured}
            onCheckedChange={setFeatured}
            label={labels.featured}
          />
          <Button type="submit" disabled={busy} className="w-full sm:w-auto">
            {labels.submit}
          </Button>
        </div>
      </form>
    </section>
  );
}
