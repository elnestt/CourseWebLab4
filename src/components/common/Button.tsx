import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border border-amber-400/40 bg-gradient-to-b from-amber-600 to-amber-800 text-amber-50 shadow-sm shadow-amber-950/30 hover:from-amber-500 hover:to-amber-700',
  secondary:
    'border border-amber-900/25 bg-[#eadbc0] text-[#3b2718] hover:bg-[#e0cca8] dark:border-amber-500/25 dark:bg-[#261b12] dark:text-amber-100 dark:hover:bg-[#322317]',
  outline:
    'border border-amber-700/40 bg-transparent text-amber-900 hover:bg-amber-900/10 dark:border-amber-400/35 dark:text-amber-200 dark:hover:bg-amber-400/10',
  ghost:
    'text-amber-900/80 hover:bg-amber-900/10 dark:text-amber-200/80 dark:hover:bg-amber-400/10',
  danger:
    'border border-red-400/30 bg-gradient-to-b from-red-700 to-red-900 text-red-50 hover:from-red-600 hover:to-red-800',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-11 px-6 text-base rounded-xl gap-2',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex cursor-pointer items-center justify-center font-semibold tracking-wide transition-all disabled:cursor-not-allowed disabled:opacity-55 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {isLoading && (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}