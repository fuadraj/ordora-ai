import type { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  required = false,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
      >
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </label>

      <div className="mt-1.5">{children}</div>

      {error ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}
