import type { ComponentProps, ReactNode } from 'react';

interface InputProps extends ComponentProps<'input'> {
  label?: string;
  error?: string;
  icon?: ReactNode;
}

export default function Input({ label, error, icon, id, className = '', ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          className={`w-full rounded-xl border border-slate-300/90 bg-white/90 py-2.5 text-sm text-slate-900 shadow-xs backdrop-blur placeholder:text-slate-400 transition-all focus:border-primary-500 focus:outline-none focus:ring-3 focus:ring-primary-500/20 dark:border-white/10 dark:bg-[#111522]/90 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-primary-400 ${
            icon ? 'pl-10 pr-4' : 'px-4'
          } ${
            error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20' : ''
          } ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}
