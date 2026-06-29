import { forwardRef, type ReactNode, type SelectHTMLAttributes } from "react";

type AuthSelectFieldProps = {
  label: string;
  error?: string;
  children: ReactNode;
} & SelectHTMLAttributes<HTMLSelectElement>;

export const AuthSelectField = forwardRef<HTMLSelectElement, AuthSelectFieldProps>(
  function AuthSelectField({ label, error, id, className = "", children, ...selectProps }, ref) {
    const fieldId = id ?? selectProps.name;

    return (
      <div className="flex flex-col gap-1">
        <label htmlFor={fieldId} className="text-sm font-medium text-slate-700">
          {label}
        </label>
        <select
          ref={ref}
          id={fieldId}
          className={`rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 ${error ? "border-red-400 focus:border-red-500 focus:ring-red-200" : ""
            } ${className}`}
          aria-invalid={error ? true : undefined}
          {...selectProps}
        >
          {children}
        </select>
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
      </div>
    );
  },
);
