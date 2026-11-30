import { Link } from 'react-router';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav
      aria-label="Хлібні крихти"
      className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium"
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            {idx > 0 && <span className="text-amber-200/70">/</span>}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="text-slate-500 transition hover:text-primary-600 dark:text-amber-200/70 dark:hover:text-primary-400"
              >
                {item.label}
              </Link>
            ) : (
              <span className="font-semibold text-slate-900 dark:text-white">{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
