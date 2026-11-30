import { useState } from 'react';
import { Link } from 'react-router';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { gamesService, type GamesQuery } from '@/services/games.service';
import api from '@/services/api';
import { useDebounce } from '@/hooks/useDebounce';
import { getErrorMessage } from '@/utils/error';
import type { Game } from '@/types/api.types';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Badge from '@/components/common/Badge';
import ErrorAlert from '@/components/common/ErrorAlert';
import Pagination from '@/components/common/Pagination';
import ConfirmModal from '@/components/common/ConfirmModal';
import { GridSkeleton, TableSkeleton } from '@/components/common/Skeleton';
import { DataGrid, DataList, DataTable, type TableColumn } from '@/components/common/DataViews';

type ViewMode = 'table' | 'grid' | 'list';

export default function GamesListPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState<number | undefined>(undefined);
  const [sortBy, setSortBy] = useState<NonNullable<GamesQuery['sortBy']>>('rating');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [gameToDelete, setGameToDelete] = useState<Game | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [extSearch, setExtSearch] = useState('');

  const debouncedSearch = useDebounce(search);
  const queryClient = useQueryClient();

  const genresQuery = useQuery({
    queryKey: ['genres'],
    queryFn: gamesService.getGenres,
  });

  const gamesQuery = useQuery({
    queryKey: ['games', { page, search: debouncedSearch, genreId, sortBy, order }],
    queryFn: () =>
      gamesService.getAll({
        page,
        limit: 6,
        search: debouncedSearch || undefined,
        genreId,
        sortBy,
        order,
      }),
    placeholderData: keepPreviousData,
  });

  const externalGamesQuery = useQuery({
    queryKey: ['external-games', extSearch],
    queryFn: async () => {
      const { data } = await api.get<{ data: Array<{ externalId: number; title: string; developer: string; genreName: string; coverUrl: string; description: string; releaseDate: string; platforms: string[] }> }>('/external-games', { params: { search: extSearch || undefined } });
      return data.data;
    },
    enabled: isImportOpen,
  });

  const importMutation = useMutation({
    mutationFn: async (item: unknown) => {
      const { data } = await api.post('/games/import', { item });
      return data;
    },
    onSuccess: async () => {
      toast.success('Гру імпортовано до вашого каталогу');
      await queryClient.invalidateQueries({ queryKey: ['games'] });
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Не вдалося імпортувати гру')),
  });

  const deleteMutation = useMutation({
    mutationFn: gamesService.remove,
    onSuccess: async () => {
      toast.success('Гру успішно видалено з каталогу');
      setGameToDelete(null);
      await queryClient.invalidateQueries({ queryKey: ['games'] });
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Не вдалося видалити гру')),
  });

  const columns: TableColumn<Game>[] = [
    {
      key: 'game',
      header: 'Гра',
      render: (game) => (
        <div className="flex items-center gap-3">
          <img
            src={game.coverUrl}
            alt={game.title}
            className="h-11 w-16 rounded-lg bg-slate-800 object-cover"
          />
          <div>
            <Link
              to={`/games/${game.id}`}
              className="font-bold text-slate-900 hover:text-primary-600 dark:text-white dark:hover:text-primary-400"
            >
              {game.title}
            </Link>
            <p className="text-xs text-slate-500 dark:text-amber-200/70">{game.developer}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'genre',
      header: 'Жанр',
      render: (game) => <Badge variant="primary">{game.genre?.name ?? 'Жанр'}</Badge>,
    },
    {
      key: 'rating',
      header: 'Рейтинг',
      render: (game) => <Badge variant="success">Рейтинг {(game.rating ?? game.averageRating ?? 0).toFixed(1)}</Badge>,
    },
    {
      key: 'hours',
      header: 'Сюжет',
      render: (game) => (
        <span className="text-slate-600 dark:text-amber-100/85">~{game.mainStoryHours} год.</span>
      ),
    },
    {
      key: 'actions',
      header: 'Дії',
      className: 'text-right',
      render: (game) => (
        <div className="inline-flex items-center justify-end gap-2">
          <Link to={`/games/${game.id}`}>
            <Button size="sm" variant="ghost">
              Деталі
            </Button>
          </Link>
          <Link to={`/games/${game.id}/edit`}>
            <Button size="sm" variant="secondary">
              Редагувати
            </Button>
          </Link>
          <Button size="sm" variant="danger" onClick={() => setGameToDelete(game)}>
            Видалити
          </Button>
        </div>
      ),
    },
  ];

  const items = gamesQuery.data?.data ?? [];
  const pagination = gamesQuery.data?.pagination;

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Головна', to: '/' },
          { label: 'Панель', to: '/dashboard' },
          { label: 'Каталог ігор' },
        ]}
      />

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Каталог відеоігор</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-amber-200/70">
            Керування базою ігор: пошук, фільтрація, сортування та CRUD-операції
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setIsImportOpen((v) => !v)}>
            {isImportOpen ? 'Закрити імпорт API' : 'Імпорт із FreeToGame API'}
          </Button>
          <Link to="/games/create">
            <Button>+ Додати нову гру</Button>
          </Link>
        </div>
      </div>

      {isImportOpen && (
        <div className="mb-6 rounded-2xl border border-primary-500/30 bg-primary-500/5 p-4">
          <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p className="text-sm font-bold">Зовнішній каталог FreeToGame API (400+ ігор)</p>
            <div className="w-full sm:w-72">
              <Input placeholder="Пошук у FreeToGame API..." value={extSearch} onChange={(e) => setExtSearch(e.target.value)} />
            </div>
          </div>
          {externalGamesQuery.isPending ? (
            <p className="text-xs text-slate-500">Завантаження ігор із зовнішнього API...</p>
          ) : (
            <div className="grid max-h-72 grid-cols-1 gap-2.5 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
              {(externalGamesQuery.data ?? []).map((ext) => (
                <div key={ext.externalId} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white p-2.5 dark:border-white/10 dark:bg-[#1c130c]">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <img src={ext.coverUrl} alt={ext.title} className="h-10 w-14 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{ext.title}</p>
                      <p className="truncate text-[11px] text-slate-500">{ext.genreName} • {ext.developer}</p>
                    </div>
                  </div>
                  <Button size="sm" isLoading={importMutation.isPending} onClick={() => importMutation.mutate(ext)}>Імпорт</Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 md:grid-cols-12 dark:border-white/10 dark:bg-[#1c130c]">
        <div className="md:col-span-4">
          <Input
            aria-label="Пошук ігор"
            placeholder="Пошук за назвою або студією..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Фільтр за жанром"
            value={genreId ?? ''}
            onChange={(e) => {
              setGenreId(e.target.value ? Number(e.target.value) : undefined);
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-[#1c130c]"
          >
            <option value="">Усі жанри</option>
            {(genresQuery.data ?? []).map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 md:col-span-3">
          <select
            aria-label="Сортування"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as NonNullable<GamesQuery['sortBy']>)}
            className="h-10 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-[#1c130c]"
          >
            <option value="rating">За рейтингом</option>
            <option value="releaseDate">За датою релізу</option>
            <option value="mainStoryHours">За тривалістю</option>
            <option value="title">За назвою</option>
          </select>

          <button
            type="button"
            onClick={() => setOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
            title="Змінити напрямок сортування"
            className="h-10 cursor-pointer rounded-xl border border-slate-300 px-3 text-sm font-bold hover:bg-slate-100 dark:border-white/15 dark:hover:bg-white/10"
          >
            {order === 'desc' ? '↓' : '↑'}
          </button>
        </div>

        <div className="flex items-center justify-end gap-1 md:col-span-2">
          {(
            [
              { id: 'table', label: 'Таблиця' },
              { id: 'grid', label: 'Сітка' },
              { id: 'list', label: 'Список' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setViewMode(mode.id)}
              className={`h-10 cursor-pointer rounded-xl px-2.5 text-xs font-semibold transition ${
                viewMode === mode.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-amber-100/85'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {gamesQuery.isPending && (viewMode === 'grid' ? <GridSkeleton /> : <TableSkeleton />)}

      {gamesQuery.isError && (
        <ErrorAlert
          message={getErrorMessage(gamesQuery.error)}
          onRetry={() => gamesQuery.refetch()}
        />
      )}

      {!gamesQuery.isPending && !gamesQuery.isError && (
        <>
          {viewMode === 'table' && (
            <DataTable items={items} columns={columns} keyExtractor={(g) => g.id} />
          )}

          {viewMode === 'grid' && (
            <DataGrid
              items={items}
              keyExtractor={(g) => g.id}
              renderItem={(game) => (
                <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-white/10 dark:bg-[#1c130c]">
                  <img
                    src={game.coverUrl}
                    alt={game.title}
                    className="h-40 w-full bg-slate-800 object-cover"
                  />
                  <div className="flex flex-1 flex-col p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <Badge variant="primary">{game.genre?.name}</Badge>
                      <Badge variant="success">Рейтинг {(game.rating ?? game.averageRating ?? 0).toFixed(1)}</Badge>
                    </div>
                    <Link
                      to={`/games/${game.id}`}
                      className="text-base font-bold hover:text-primary-600 dark:hover:text-primary-400"
                    >
                      {game.title}
                    </Link>
                    <p className="text-xs text-slate-500">{game.developer}</p>
                    <p className="mt-2 line-clamp-2 flex-1 text-xs text-slate-600 dark:text-amber-100/85">
                      {game.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 dark:border-white/10">
                      <Link to={`/games/${game.id}/edit`}>
                        <Button size="sm" variant="secondary">
                          Редагувати
                        </Button>
                      </Link>
                      <Button size="sm" variant="danger" onClick={() => setGameToDelete(game)}>
                        Видалити
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            />
          )}

          {viewMode === 'list' && (
            <DataList
              items={items}
              keyExtractor={(g) => g.id}
              renderItem={(game) => (
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <img
                      src={game.coverUrl}
                      alt={game.title}
                      className="h-16 w-24 rounded-xl bg-slate-800 object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/games/${game.id}`}
                          className="text-base font-bold hover:text-primary-600 dark:hover:text-primary-400"
                        >
                          {game.title}
                        </Link>
                        <Badge variant="success">Рейтинг {(game.rating ?? game.averageRating ?? 0).toFixed(1)}</Badge>
                      </div>
                      <p className="text-xs text-slate-500">
                        {game.developer} • {game.genre?.name} • ~{game.mainStoryHours} год.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link to={`/games/${game.id}`}>
                      <Button size="sm" variant="ghost">
                        Деталі
                      </Button>
                    </Link>
                    <Link to={`/games/${game.id}/edit`}>
                      <Button size="sm" variant="secondary">
                        Редагувати
                      </Button>
                    </Link>
                    <Button size="sm" variant="danger" onClick={() => setGameToDelete(game)}>
                      Видалити
                    </Button>
                  </div>
                </div>
              )}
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
        isOpen={Boolean(gameToDelete)}
        title="Видалити гру з каталогу?"
        description={`Ви дійсно хочете видалити «${gameToDelete?.title}»? Цю дію неможливо скасувати.`}
        isLoading={deleteMutation.isPending}
        onCancel={() => setGameToDelete(null)}
        onConfirm={() => gameToDelete && deleteMutation.mutate(gameToDelete.id)}
      />
    </div>
  );
}
