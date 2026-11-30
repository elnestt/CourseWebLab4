import type { ComponentProps, ReactNode } from 'react';

interface CardProps extends ComponentProps<'article'> {
  title?: string;
  subtitle?: string;
  media?: ReactNode;
  footer?: ReactNode;
}

export default function Card({
  title,
  subtitle,
  media,
  footer,
  children,
  className = '',
  ...props
}: CardProps) {
  return (
    <article
      className={`group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary-500/40 hover:shadow-xl hover:shadow-primary-500/10 dark:border-white/10 dark:bg-[#1c130c] dark:hover:border-primary-400/40 dark:hover:shadow-primary-500/15 ${className}`}
      {...props}
    >
      <div>
        {media && <div className="overflow-hidden">{media}</div>}

        <div className="p-5">
          {(title || subtitle) && (
            <header className="mb-3">
              {title && (
                <h3 className="text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-primary-600 dark:text-slate-100 dark:group-hover:text-primary-400">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-amber-200/70">
                  {subtitle}
                </p>
              )}
            </header>
          )}
          <div className="text-sm text-slate-600 dark:text-amber-100/85">{children}</div>
        </div>
      </div>

      {footer && (
        <footer className="border-t border-slate-100 bg-slate-50/60 px-5 py-3.5 dark:border-white/5 dark:bg-white/[0.02]">
          {footer}
        </footer>
      )}
    </article>
  );
}
