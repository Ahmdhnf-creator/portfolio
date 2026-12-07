"use client";

import { Children, cloneElement, isValidElement, useId } from "react";
import type { ReactElement, ReactNode } from "react";

type FormFieldProps = {
  label: string;
  children: ReactNode;
  hint?: string;
  // Pesan error ditampilkan inline (pola notifikasi task 012) dan
  // dihubungkan ke kontrol via aria-describedby + aria-invalid (§9.3).
  error?: string;
  required?: boolean;
};

// Field wrapper: satu label + kontrol + hint/error. Menyuntikkan id dan
// aria ke child tunggal (Input/Select/dkk. — kontrol harus menerima prop).
export function FormField({
  label,
  children,
  hint,
  error,
  required = false,
}: FormFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const child = Children.only(children);

  const control = isValidElement(child)
    ? cloneElement(child as ReactElement<Record<string, unknown>>, {
        id,
        "aria-describedby": hint || error ? messageId : undefined,
        "aria-required": required || undefined,
      })
    : child;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-0.5 text-red-600">
            *
          </span>
        ) : null}
      </label>
      {control}
      {hint && !error ? <p className="text-xs text-muted">{hint}</p> : null}
      {error ? (
        <p id={messageId} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
