import { useState } from 'react';
import { Link } from 'react-router';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { logsService, type LogsQuery } from '@/services/logs.service';
import { useDebounce } from '@/hooks/useDebounce';
import { getErrorMessage } from '@/utils/error';
import type { GameLog, GameStatus } from '@/types/api.types';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Badge from '@/components/common/Badge';
import ErrorAlert from '@/components/common/ErrorAlert';
import Pagination from '@/components/common/Pagination';
import ConfirmModal from '@/components/common/ConfirmModal';
import { TableSkeleton } from '@/components/common/Skeleton';
import { DataList, DataTable, type TableColumn } from '@/components/common/DataViews';

const STATUS_LABELS: Record<
  GameStatus,
  { label: string; variant: 'primary' | 'success' | 'warning' | 'neutral' }
> = {
  PLAYING: { label: 'Граю зараз', variant: 'primary' },
  COMPLETED: { label: 'Пройдено', variant: 'success' },
  BACKLOG: { label: 'У планах', variant: 'warning' },
  DROPPED: { label: 'Кинуто', variant: 'neutral' },
  WISHLIST: { label: 'Бажане', variant: 'neutral' },
};

export default function LogsListPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<GameStatus | undefined>(undefined);
  const [sortBy, setSortBy] = useState<NonNullable<LogsQuery['sortBy']>>('updatedAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<'table' | 'list'>('table');
  const [logToDelete, setLogToDelete] = useState<GameLog | null>(null);

  const debouncedSearch = useDebounce(search);
  const queryClient = useQueryClient();

  const logsQuery = useQuery({
    queryKey: ['logs', { page, search: debouncedSearch, status, sortBy, order }],
    queryFn: () =>
      logsService.getAll({
        page,
        limit: 6,
        search: debouncedSearch || undefined,
        status,
        sortBy,
        order,
      }),
    placeholderData: keepPreviousData,
  });

  const deleteMutation = useMutation({
    mutationFn: logsService.remove,
    onSuccess: async () => {
      toast.success('Запис видалено зі щоденника');
      setLogToDelete(null);
      await queryClient.invalidateQueries({ queryKey: ['logs'] });
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Не вдалося видалити запис')),
  });

  const columns: TableColumn<GameLog>[] = [
    {
      key: 'game',
      header: 'Гра',
      render: (log) => (
        <div className="flex items-center gap-3">
          <img
            src={log.game?.coverUrl ?? '/blood-of-dawn.jpg'}
            alt={log.game?.title ?? 'Гра'}
            className="h-11 w-16 rounded-lg bg-slate-800 object-cover"
          />
          <div>
            <Link
              to={`/logs/${log.id}`}
              className="font-bold text-slate-900 hover:text-primary-600 dark:text-white dark:hover:text-primary-400"
            >
              {log.game?.title ?? `Гра #${log.gameId}`}
            </Link>
            <p className="text-xs text-slate-500">{log.platform}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Статус',
      render: (log) => {
        const meta = STATUS_LABELS[log.status];
        return <Badge variant={meta.variant}>{meta.label}</Badge>;
      },
    },
    {
      key: 'hours',
      header: 'Награно',
      render: (log) => <span className="font-semibold">{log.hoursPlayed} год.</span>,
    },
    {
      key: 'rating',
      header: 'Моя оцінка',
      render: (log) =>
        typeof log.rating === 'number' ? (
          <Badge variant="success">Рейтинг {log.rating.toFixed(1)}</Badge>
        ) : (
          <span className="text-xs text-amber-200/70">Без оцінки</span>
        ),
    },
    {
      key: 'actions',
      header: 'Дії',
      className: 'text-right',
      render: (log) => (
        <div className="inline-flex items-center justify-end gap-2">
          <Link to={`/logs/${log.id}`}>
            <Button size="sm" variant="ghost">
              Деталі
            </Button>
          </Link>
          <Link to={`/logs/${log.id}/edit`}>
            <Button size="sm" variant="secondary">
              Редагувати
            </Button>
          </Link>
          <Button size="sm" variant="danger" onClick={() => setLogToDelete(log)}>
            Видалити
          </Button>
        </div>
      ),
    },
  ];

  const items = logsQuery.data?.data ?? [];
  const pagination = logsQuery.data?.pagination;

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Головна', to: '/' },
          { label: 'Панель', to: '/dashboard' },
          { label: 'Щоденник проходжень' },
        ]}
      />

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Щоденник проходжень</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-amber-200/70">
            Ваш особистий прогрес, витрачені години, платформи та враження від ігор
          </p>
        </div>
        <Link to="/logs/create">
          <Button>+ Додати запис</Button>
        </Link>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 md:grid-cols-12 dark:border-white/10 dark:bg-[#1c130c]">
        <div className="md:col-span-4">
          <Input
            aria-label="Пошук у щоденнику"
            placeholder="Пошук за грою або платформою..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Фільтр за статусом"
            value={status ?? ''}
            onChange={(e) => {
              setStatus((e.target.value || undefined) as GameStatus | undefined);
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-[#1c130c]"
          >
            <option value="">Усі статуси</option>
            {Object.entries(STATUS_LABELS).map(([key, val]) => (
              <option key={key} value={key}>
                {val.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 md:col-span-3">
          <select
            aria-label="Сортування записів"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as NonNullable<LogsQuery['sortBy']>)}
            className="h-10 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-[#1c130c]"
          >
            <option value="updatedAt">За датою оновлення</option>
            <option value="hoursPlayed">За годинами</option>
            <option value="rating">За моєю оцінкою</option>
          </select>

          <button
            type="button"
            onClick={() => setOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
            className="h-10 cursor-pointer rounded-xl border border-slate-300 px-3 text-sm font-bold hover:bg-slate-100 dark:border-white/15 dark:hover:bg-white/10"
          >
            {order === 'desc' ? '↓' : '↑'}
          </button>
        </div>

        <div className="flex items-center justify-end gap-1 md:col-span-2">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`h-10 cursor-pointer rounded-xl px-3 text-xs font-semibold transition ${
              viewMode === 'table'
                ? 'bg-primary-600 text-white'
                : 'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-amber-100/85'
            }`}
          >
            Таблиця
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`h-10 cursor-pointer rounded-xl px-3 text-xs font-semibold transition ${
              viewMode === 'list'
                ? 'bg-primary-600 text-white'
                : 'bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-amber-100/85'
            }`}
          >
            Список
          </button>
        </div>
      </div>

      {logsQuery.isPending && <TableSkeleton />}

      {logsQuery.isError && (
        <ErrorAlert message={getErrorMessage(logsQuery.error)} onRetry={() => logsQuery.refetch()} />
      )}

      {!logsQuery.isPending && !logsQuery.isError && (
        <>
          {viewMode === 'table' ? (
            <DataTable items={items} columns={columns} keyExtractor={(l) => l.id} />
          ) : (
            <DataList
              items={items}
              keyExtractor={(l) => l.id}
              renderItem={(log) => {
                const meta = STATUS_LABELS[log.status];
                return (
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/logs/${log.id}`}
                          className="text-base font-bold hover:text-primary-600 dark:hover:text-primary-400"
                        >
                          {log.game?.title ?? `Гра #${log.gameId}`}
                        </Link>
                        <Badge variant={meta.variant}>{meta.label}</Badge>
                        <span className="text-xs text-slate-500">• {log.hoursPlayed} год.</span>
                      </div>
                      {log.notes && (
                        <p className="mt-1 text-xs text-slate-600 dark:text-amber-100/85">{log.notes}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Link to={`/logs/${log.id}/edit`}>
                        <Button size="sm" variant="secondary">
                          Редагувати
                        </Button>
                      </Link>
                      <Button size="sm" variant="danger" onClick={() => setLogToDelete(log)}>
                        Видалити
                      </Button>
                    </div>
                  </div>
                );
              }}
            />
          )}

          {pagination && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.total}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(logToDelete)}
        title="Видалити запис зі щоденника?"
        description={`Запис про проходження «${logToDelete?.game?.title ?? 'цієї гри'}» буде остаточно видалено.`}
        isLoading={deleteMutation.isPending}
        onCancel={() => setLogToDelete(null)}
        onConfirm={() => logToDelete && deleteMutation.mutate(logToDelete.id)}
      />
    </div>
  );
}