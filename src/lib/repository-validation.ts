import "server-only";

export class RepositoryValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RepositoryValidationError";
  }
}

export class RepositoryNotFoundError extends Error {
  constructor(resource: string, id: string) {
    super(`${resource} tidak ditemukan: ${id}`);
    this.name = "RepositoryNotFoundError";
  }
}

export function requiredTrimmed(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new RepositoryValidationError(`${field} wajib non-empty string.`);
  }
  return value.trim();
}

export function requireBoolean(value: unknown, field: string): boolean {
  if (typeof value !== "boolean") {
    throw new RepositoryValidationError(`${field} wajib boolean.`);
  }
  return value;
}

export function optionalTrimmed(
  value: unknown,
  field: string,
): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== "string") {
    throw new RepositoryValidationError(`${field} wajib string/null.`);
  }
  if (value.trim() === "") {
    throw new RepositoryValidationError(
      `${field} kosong; gunakan null untuk membersihkan, bukan "".`,
    );
  }
  return value.trim();
}
