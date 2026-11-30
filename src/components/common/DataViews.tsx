import type { ReactNode } from 'react';

export interface TableColumn<T> {
  key: string;
  header: string;
  className?: string;
  render: (item: T) => ReactNode;
}

interface TableProps<T> {
  items: T[];
  columns: TableColumn<T>[];
  keyExtractor: (item: T) => string | number;
  emptyMessage?: string;
}

export function DataTable<T>({
  items,
  columns,
  keyExtractor,
  emptyMessage = 'Записів не знайдено',
}: TableProps<T>) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-white/15 dark:text-amber-200/70">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-white/10 dark:bg-[#1c130c]">
      <table className="min-w-full divide-y divide-slate-200/80 dark:divide-white/10">
        <thead className="bg-slate-50 dark:bg-white/5">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-amber-200/70 ${col.className ?? ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
          {items.map((item) => (
            <tr
              key={keyExtractor(item)}
              className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"
            >
              {columns.map((col) => (
                <td key={col.key} className={`px-5 py-4 text-sm ${col.className ?? ''}`}>
                  {col.render(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface CollectionProps<T> {
  items: T[];
  keyExtractor: (item: T) => string | number;
  renderItem: (item: T) => ReactNode;
  emptyMessage?: string;
}

export function DataList<T>({
  items,
  keyExtractor,
  renderItem,
  emptyMessage = 'Список порожній',
}: CollectionProps<T>) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-white/15 dark:text-amber-200/70">
        {emptyMessage}
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={keyExtractor(item)}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-primary-500/40 dark:border-white/10 dark:bg-[#1c130c]"
        >
          {renderItem(item)}
        </li>
      ))}
    </ul>
  );
}

export function DataGrid<T>({
  items,
  keyExtractor,
  renderItem,
  emptyMessage = 'Карток не знайдено',
}: CollectionProps<T>) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-white/15 dark:text-amber-200/70">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <div key={keyExtractor(item)}>{renderItem(item)}</div>
      ))}
    </div>
  );
}
