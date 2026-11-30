import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-amber-950/80 dark:text-amber-200/80"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`h-10 w-full rounded-xl border border-amber-900/25 bg-[#fdf8ee] px-3.5 text-sm text-[#2b1d12] placeholder:text-amber-900/40 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 dark:border-amber-500/25 dark:bg-[#1c130c] dark:text-amber-50 dark:placeholder:text-amber-200/35 dark:focus:border-amber-400 ${
            error ? 'border-red-600 focus:border-red-600' : ''
          } ${className}`}
          {...props}
        />
        {error && <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;