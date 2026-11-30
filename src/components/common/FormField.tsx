import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export default function FormField({ label, error, hint, children }: FormFieldProps) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </span>
      {children}
      {hint && !error && (
        <span className="block text-xs text-slate-500 dark:text-amber-200/70">{hint}</span>
      )}
      {error && (
        <span role="alert" className="block text-xs font-medium text-rose-500">
          {error}
        </span>
      )}
    </label>
  );
}
