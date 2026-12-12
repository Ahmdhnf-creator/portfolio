import assert from "node:assert/strict";
import test from "node:test";

import {
  MAX_THUMBNAIL_BYTES,
  PROJECT_STATUSES,
  validateCreateProjectFormData,
  type CreateProjectValidationErrors,
} from "./create-project-validation";

function imageFile(type = "image/png", size = 4, name = "thumbnail.png"): File {
  return new File([new Uint8Array(size)], name, { type });
}

function validFormData(): FormData {
  const formData = new FormData();
  formData.set("title", "Project title");
  formData.set("categoryId", "category-id");
  formData.set("subCategoryId", "sub-category-id");
  formData.set("thumbnail", imageFile());
  formData.set("description", "Project description");
  formData.set("status", "Draft");
  formData.set("featured", "true");
  return formData;
}

test("validateCreateProjectFormData accepts required + optional + status + Featured + one thumbnail", () => {
  assert.deepEqual(validateCreateProjectFormData(validFormData()), {});

  const withoutSubCategory = validFormData();
  withoutSubCategory.set("subCategoryId", "");
  assert.deepEqual(validateCreateProjectFormData(withoutSubCategory), {});

  for (const type of ["image/jpeg", "image/png", "image/webp"]) {
    const formData = validFormData();
    formData.set("thumbnail", imageFile(type));
    assert.deepEqual(validateCreateProjectFormData(formData), {});
  }

  assert.deepEqual(PROJECT_STATUSES, ["Draft", "Published", "Archived"]);
});

test('validateCreateProjectFormData rejects `[...]`, `""`, blank, `null`, unavailable + invalid output', () => {
  const fields = [
    "title",
    "categoryId",
    "thumbnail",
    "description",
    "status",
  ] as const;

  for (const field of fields) {
    for (const value of ["[...]", "", "   ", null, undefined]) {
      const formData = validFormData();
      if (value === null || value === undefined) formData.delete(field);
      else formData.set(field, value);
      const errors = validateCreateProjectFormData(formData);
      assert.ok(errors[field], `${field}: ${String(value)}`);
    }
  }

  const invalidStatus = validFormData();
  invalidStatus.set("status", "Deleted");
  assert.ok(validateCreateProjectFormData(invalidStatus).status);

  const invalidThumbnailType = validFormData();
  invalidThumbnailType.set("thumbnail", imageFile("image/gif", 4, "x.gif"));
  assert.equal(
    validateCreateProjectFormData(invalidThumbnailType).thumbnail,
    "unsupportedType",
  );

  const tooLarge = validFormData();
  tooLarge.set("thumbnail", imageFile("image/png", MAX_THUMBNAIL_BYTES + 1));
  assert.equal(validateCreateProjectFormData(tooLarge).thumbnail, "tooLarge");

  const malformed = validFormData();
  malformed.set("thumbnail", "[...]");
  assert.ok(validateCreateProjectFormData(malformed).thumbnail);
});

test("validateCreateProjectFormData requires exactly one thumbnail + matching valid SubCategory id + no extra fields", () => {
  const multiple = validFormData();
  multiple.append("thumbnail", imageFile("image/jpeg", 4, "x.jpeg"));
  assert.equal(validateCreateProjectFormData(multiple).thumbnail, "multiple");

  const matching = validFormData();
  matching.set("subCategoryId", "sub-category-id");
  assert.deepEqual(validateCreateProjectFormData(matching), {});

  const invalidSubCategory = validFormData();
  invalidSubCategory.set("subCategoryId", "[...]");
  assert.ok(validateCreateProjectFormData(invalidSubCategory).subCategoryId);

  const extras = validFormData();
  extras.set("year", "2026");
  extras.set("tools", "x");
  extras.set("liveUrl", "x");
  extras.set("github", "x");
  extras.set("authUid", "x");
  extras.set("isAdmin", "true");
  extras.set("role", "admin");
  extras.set("session", "x");
  extras.set("token", "x");
  assert.deepEqual(validateCreateProjectFormData(extras), {});

  const satisfiesShape: CreateProjectValidationErrors = {};
  assert.deepEqual(satisfiesShape, {});
});

test("validateCreateProjectFormData optionalThumbnail accepts omitted + no-file + blank, rejects invalid replacement", () => {
  const omitted = validFormData();
  omitted.delete("thumbnail");
  assert.deepEqual(
    validateCreateProjectFormData(omitted, { thumbnailRequired: false }),
    {},
  );

  const noFile = validFormData();
  noFile.set("thumbnail", new File([], "", { type: "" }));
  assert.deepEqual(
    validateCreateProjectFormData(noFile, { thumbnailRequired: false }),
    {},
  );

  const blank = validFormData();
  blank.set("thumbnail", "");
  assert.deepEqual(
    validateCreateProjectFormData(blank, { thumbnailRequired: false }),
    {},
  );

  // Create still requires a thumbnail (default).
  assert.equal(validateCreateProjectFormData(omitted).thumbnail, "required");

  for (const value of ["[...]", "   ", "null", "unavailable", "not-a-file"]) {
    const formData = validFormData();
    formData.set("thumbnail", value);
    assert.ok(
      validateCreateProjectFormData(formData, { thumbnailRequired: false })
        .thumbnail,
      value,
    );
  }

  const gif = validFormData();
  gif.set("thumbnail", imageFile("image/gif", 4, "x.gif"));
  assert.equal(
    validateCreateProjectFormData(gif, { thumbnailRequired: false }).thumbnail,
    "unsupportedType",
  );

  const tooLarge = validFormData();
  tooLarge.set("thumbnail", imageFile("image/png", MAX_THUMBNAIL_BYTES + 1));
  assert.equal(
    validateCreateProjectFormData(tooLarge, { thumbnailRequired: false })
      .thumbnail,
    "tooLarge",
  );

  const multiple = validFormData();
  multiple.append("thumbnail", imageFile());
  assert.equal(
    validateCreateProjectFormData(multiple, { thumbnailRequired: false })
      .thumbnail,
    "multiple",
  );
});
