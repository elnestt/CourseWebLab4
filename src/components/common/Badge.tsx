import type { ReactNode } from 'react';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  primary:
    'border-amber-700/35 bg-amber-800/15 text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200',
  success:
    'border-emerald-800/35 bg-emerald-800/15 text-emerald-900 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200',
  warning:
    'border-orange-800/35 bg-orange-800/15 text-orange-900 dark:border-orange-400/30 dark:bg-orange-500/15 dark:text-orange-200',
  danger:
    'border-red-800/40 bg-red-900/20 text-red-900 dark:border-red-400/35 dark:bg-red-900/40 dark:text-red-200',
  neutral:
    'border-stone-500/30 bg-stone-500/10 text-stone-700 dark:border-stone-400/25 dark:bg-stone-500/15 dark:text-stone-300',
};

export default function Badge({ variant = 'neutral', className = '', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-semibold ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}