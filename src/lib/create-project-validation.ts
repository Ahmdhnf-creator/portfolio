export const MAX_THUMBNAIL_BYTES = 10 * 1024 * 1024;
export const PROJECT_STATUSES = ["Draft", "Published", "Archived"] as const;
export const THUMBNAIL_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export type ProjectCreateStatus = (typeof PROJECT_STATUSES)[number];
export type CreateProjectField =
  | "title"
  | "categoryId"
  | "subCategoryId"
  | "thumbnail"
  | "description"
  | "status";
export type CreateProjectValidationError =
  "required" | "invalid" | "unsupportedType" | "tooLarge" | "multiple";
export type CreateProjectValidationErrors = Partial<
  Record<CreateProjectField, CreateProjectValidationError>
>;

function text(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

function pendingOrUnavailable(value: string): boolean {
  const normalized = value.trim().toLowerCase();
  return (
    normalized === "[...]" ||
    normalized === "null" ||
    normalized === "unavailable"
  );
}

export function validProjectId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmedValue = value.trim();
  if (trimmedValue === "" || pendingOrUnavailable(trimmedValue)) return null;
  return trimmedValue;
}

function invalidRequiredText(formData: FormData, field: string): boolean {
  const value = text(formData, field);
  return value === "" || pendingOrUnavailable(value);
}

export function validateCreateProjectFormData(
  formData: FormData,
  { thumbnailRequired = true }: { thumbnailRequired?: boolean } = {},
): CreateProjectValidationErrors {
  const errors: CreateProjectValidationErrors = {};

  if (invalidRequiredText(formData, "title")) errors.title = "required";
  if (invalidRequiredText(formData, "categoryId"))
    errors.categoryId = "required";
  if (invalidRequiredText(formData, "description"))
    errors.description = "required";

  const rawSubCategoryId = formData.get("subCategoryId");
  if (rawSubCategoryId !== null && typeof rawSubCategoryId !== "string") {
    errors.subCategoryId = "invalid";
  } else if (
    typeof rawSubCategoryId === "string" &&
    rawSubCategoryId.trim() !== ""
  ) {
    if (pendingOrUnavailable(rawSubCategoryId))
      errors.subCategoryId = "invalid";
  }

  const status = text(formData, "status");
  if (status === "") errors.status = "required";
  else if (!(PROJECT_STATUSES as readonly string[]).includes(status)) {
    errors.status = pendingOrUnavailable(status) ? "required" : "invalid";
  }

  const thumbnails = formData.getAll("thumbnail");
  const isOmittedThumbnail = (value: FormDataEntryValue | null): boolean =>
    value === null ||
    value === "" ||
    (value instanceof File &&
      value.size === 0 &&
      (value.name ?? "").trim() === "");
  if (thumbnails.length === 0) {
    if (thumbnailRequired) errors.thumbnail = "required";
  } else if (thumbnails.length > 1) errors.thumbnail = "multiple";
  else {
    const thumbnail = thumbnails[0];
    if (!thumbnailRequired && isOmittedThumbnail(thumbnail)) {
      // No replacement chosen on edit; keep current thumbnail.
    } else if (
      thumbnail === null ||
      thumbnail === undefined ||
      thumbnail === ""
    ) {
      errors.thumbnail = "required";
    } else if (!(thumbnail instanceof File)) {
      errors.thumbnail = invalidPlaceholderThumbnail(thumbnail)
        ? "required"
        : "invalid";
    } else if (thumbnail.size === 0) errors.thumbnail = "required";
    else if (thumbnail.size > MAX_THUMBNAIL_BYTES)
      errors.thumbnail = "tooLarge";
    else if (!(thumbnail.type in THUMBNAIL_TYPES)) {
      errors.thumbnail = "unsupportedType";
    }
  }

  return errors;
}

function invalidPlaceholderThumbnail(value: unknown): boolean {
  return typeof value === "string" && pendingOrUnavailable(value);
}
