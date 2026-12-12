import type { AdminFeedbackMessages } from "@/components/AdminFeedback";
import {
  AdminCategoryCreate,
  AdminCategoryDelete,
  AdminCategoryRename,
  AdminSubCategoryCreate,
  AdminSubCategoryDelete,
  AdminSubCategoryMove,
  AdminSubCategoryRename,
  type AdminCategoryActionsLabels,
} from "@/components/AdminCategoryActions";

export type AdminCategoriesLabels = AdminCategoryActionsLabels & {
  title: string;
  subCategories: string;
  noCategories: string;
  noSubCategories: string;
};

export type AdminCategoryItem = {
  id: string;
  name: string;
  subCategories: Array<{ id: string; name: string; categoryId: string }>;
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

export function AdminCategories({
  labels,
  categories,
  feedback,
  createAction,
  updateAction,
  deleteAction,
  createSubCategoryAction,
  updateSubCategoryAction,
  deleteSubCategoryAction,
  moveSubCategoryAction,
}: {
  labels: AdminCategoriesLabels;
  categories: AdminCategoryItem[];
  feedback?: Pick<AdminFeedbackMessages, "success" | "failure">;
  createAction?: (formData: FormData) => Promise<{ ok: boolean }>;
  updateAction?: (
    categoryId: string,
    formData: FormData,
  ) => Promise<{ ok: boolean }>;
  deleteAction?: (categoryId: string) => Promise<{ ok: boolean }>;
  createSubCategoryAction?: (
    categoryId: string,
    formData: FormData,
  ) => Promise<{ ok: boolean }>;
  updateSubCategoryAction?: (
    subCategoryId: string,
    formData: FormData,
  ) => Promise<{ ok: boolean }>;
  deleteSubCategoryAction?: (subCategoryId: string) => Promise<{ ok: boolean }>;
  moveSubCategoryAction?: (
    subCategoryId: string,
    targetCategoryId: string,
  ) => Promise<{ ok: boolean }>;
}) {
  const renderedCategories = categories
    .map((category) => ({
      id: renderedValue(category.id),
      name: renderedValue(category.name),
      subCategories: (category.subCategories ?? [])
        .map((subCategory) => ({
          id: renderedValue(subCategory.id),
          name: renderedValue(subCategory.name),
        }))
        .filter((subCategory) => subCategory.id && subCategory.name) as Array<{
        id: string;
        name: string;
      }>,
    }))
    .filter((category) => category.id && category.name) as Array<{
    id: string;
    name: string;
    subCategories: Array<{ id: string; name: string }>;
  }>;

  return (
    <section
      aria-labelledby="admin-categories-title"
      className="flex flex-col gap-6"
    >
      <h1
        id="admin-categories-title"
        className="text-h1 font-semibold text-ink dark:text-zinc-100"
      >
        {labels.title}
      </h1>

      {createAction && feedback ? (
        <AdminCategoryCreate
          labels={labels}
          feedback={feedback}
          action={createAction}
        />
      ) : null}

      {renderedCategories.length === 0 ? (
        <p className="rounded-2xl border border-zinc-200 p-5 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          {labels.noCategories}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {renderedCategories.map((category) => (
            <li key={category.id} className="w-full">
              <details className="w-full rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
                <summary className="w-full cursor-pointer rounded-xl focus-visible:ring-2 focus-visible:ring-ink/25 focus-visible:outline-none dark:focus-visible:ring-zinc-100">
                  <span className="break-words font-semibold text-ink dark:text-zinc-100">
                    {category.name}
                  </span>
                </summary>

                <div className="mt-4 flex flex-col gap-5">
                  <div>
                    <h2 className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      {labels.subCategories}
                    </h2>
                    {category.subCategories.length > 0 ? (
                      <ul className="mt-3 flex flex-col gap-4">
                        {category.subCategories.map((subCategory) => (
                          <li
                            key={subCategory.id}
                            className="flex flex-col gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"
                          >
                            <span className="break-words text-sm font-medium text-zinc-700 dark:text-zinc-300">
                              {subCategory.name}
                            </span>
                            {updateSubCategoryAction && feedback ? (
                              <AdminSubCategoryRename
                                subCategoryId={subCategory.id}
                                name={subCategory.name}
                                labels={labels}
                                feedback={feedback}
                                action={updateSubCategoryAction}
                              />
                            ) : null}
                            {moveSubCategoryAction && feedback ? (
                              <AdminSubCategoryMove
                                subCategoryId={subCategory.id}
                                currentCategoryId={category.id}
                                categories={renderedCategories.map(
                                  ({ id, name }) => ({ id, name }),
                                )}
                                labels={labels}
                                feedback={feedback}
                                action={moveSubCategoryAction}
                              />
                            ) : null}
                            {deleteSubCategoryAction && feedback ? (
                              <div className="flex w-full sm:justify-end">
                                <AdminSubCategoryDelete
                                  subCategoryId={subCategory.id}
                                  labels={labels}
                                  feedback={feedback}
                                  action={deleteSubCategoryAction}
                                />
                              </div>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                        {labels.noSubCategories}
                      </p>
                    )}

                    {createSubCategoryAction && feedback ? (
                      <AdminSubCategoryCreate
                        categoryId={category.id}
                        labels={labels}
                        feedback={feedback}
                        action={createSubCategoryAction}
                      />
                    ) : null}
                  </div>

                  {updateAction && feedback ? (
                    <AdminCategoryRename
                      categoryId={category.id}
                      name={category.name}
                      labels={labels}
                      feedback={feedback}
                      action={updateAction}
                    />
                  ) : null}

                  {deleteAction && feedback ? (
                    <div className="flex w-full sm:justify-end">
                      <AdminCategoryDelete
                        categoryId={category.id}
                        labels={labels}
                        feedback={feedback}
                        action={deleteAction}
                      />
                    </div>
                  ) : null}
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
