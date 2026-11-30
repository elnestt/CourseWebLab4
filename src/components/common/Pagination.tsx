import Button from './Button';

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems?: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1 && !totalItems) return null;

  return (
    <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 sm:flex-row dark:border-white/10 dark:bg-[#1c130c]">
      <p className="text-xs text-slate-500 dark:text-amber-200/70">
        Сторінка <span className="font-bold text-slate-900 dark:text-white">{page}</span> із{' '}
        <span className="font-bold text-slate-900 dark:text-white">{totalPages}</span>
        {typeof totalItems === 'number' && ` (усього записів: ${totalItems})`}
      </p>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          ← Попередня
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Наступна →
        </Button>
      </div>
    </div>
  );
}
