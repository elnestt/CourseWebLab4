import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { gameLogSchema, type GameLogFormData, type GameLogFormInput } from '@/schemas/log.schema';
import { logsService } from '@/services/logs.service';
import { gamesService } from '@/services/games.service';
import { getErrorMessage } from '@/utils/error';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import FormField from '@/components/common/FormField';
import Skeleton from '@/components/common/Skeleton';

interface SelectedGameInfo {
  id: number;
  title: string;
  developer: string;
  coverUrl: string;
  genre?: { name: string };
}

export default function LogFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const preselectedGameId = searchParams.get('gameId') ?? '';

  const isEditMode = Boolean(id);
  const logId = Number(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedGame, setSelectedGame] = useState<SelectedGameInfo | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const existingLogQuery = useQuery({
    queryKey: ['logs', logId],
    queryFn: () => logsService.getById(logId),
    enabled: isEditMode && Number.isFinite(logId),
  });

  const rawTargetId = existingLogQuery.data?.gameId ?? preselectedGameId;
  const targetGameId = rawTargetId !== '' ? Number(rawTargetId) : NaN;

  const targetGameQuery = useQuery({
    queryKey: ['games', targetGameId],
    queryFn: () => gamesService.getById(targetGameId),
    enabled: Number.isFinite(targetGameId) && targetGameId > 0,
  });

  const gamesSearchQuery = useQuery({
    queryKey: ['games', 'search-select', debouncedSearch],
    queryFn: () =>
      gamesService.getAll({
        page: 1,
        limit: 20,
        search: debouncedSearch || undefined,
        sortBy: 'rating',
        order: 'desc',
      }),
    enabled: !selectedGame,
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<GameLogFormInput, unknown, GameLogFormData>({
    resolver: zodResolver(gameLogSchema),
    defaultValues: {
      gameId: preselectedGameId,
      status: 'PLAYING',
      hoursPlayed: '0',
      platform: 'PC',
    },
  });

  useEffect(() => {
    if (existingLogQuery.data) {
      const l = existingLogQuery.data;
      reset({
        gameId: String(l.gameId),
        status: l.status,
        hoursPlayed: String(l.hoursPlayed),
        rating: typeof l.rating === 'number' ? String(l.rating) : '',
        platform: l.platform,
        notes: l.notes ?? '',
      });
      if (l.game) {
        setSelectedGame({
          id: l.game.id,
          title: l.game.title,
          developer: l.game.developer,
          coverUrl: l.game.coverUrl,
          genre: l.game.genre,
        });
      }
    }
  }, [existingLogQuery.data, reset]);

  useEffect(() => {
    if (targetGameQuery.data) {
      const g = targetGameQuery.data;
      setSelectedGame({
        id: g.id,
        title: g.title,
        developer: g.developer,
        coverUrl: g.coverUrl,
        genre: g.genre,
      });
      setValue('gameId', String(g.id), { shouldValidate: true });
    }
  }, [targetGameQuery.data, setValue]);

  const handleSelectGame = (g: SelectedGameInfo) => {
    setSelectedGame(g);
    setValue('gameId', String(g.id), { shouldValidate: true });
    setSearchTerm('');
    setIsDropdownOpen(false);
  };

  const handleClearGame = () => {
    setSelectedGame(null);
    setValue('gameId', '', { shouldValidate: false });
    setSearchTerm('');
    setIsDropdownOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (data: GameLogFormData) =>
      isEditMode ? logsService.update(logId, data) : logsService.create(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['logs'] });
      await queryClient.invalidateQueries({ queryKey: ['games'] });
      toast.success(isEditMode ? 'Запис у щоденнику оновлено' : 'Гру додано у щоденник');
      navigate('/logs');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Помилка збереження запису')),
  });

  if (isEditMode && existingLogQuery.isPending) {
    return <Skeleton className="h-96 w-full rounded-3xl" />;
  }

  const searchResults = gamesSearchQuery.data?.data ?? [];

  return (
    <div className="mx-auto max-w-2xl">
      <Breadcrumbs
        items={[
          { label: 'Головна', to: '/' },
          { label: 'Щоденник', to: '/logs' },
          { label: isEditMode ? 'Редагування запису' : 'Новий запис' },
        ]}
      />

      <h1 className="mb-6 text-2xl font-extrabold sm:text-3xl">
        {isEditMode ? 'Редагування запису у щоденнику' : 'Новий запис у щоденник'}
      </h1>

      <form
        onSubmit={handleSubmit((data) => saveMutation.mutate(data))}
        noValidate
        className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#1c130c]"
      >
        <FormField label="Гра з каталогу" error={errors.gameId?.message}>
          <input type="hidden" {...register('gameId')} />

          {targetGameQuery.isPending && !selectedGame ? (
            <div className="flex h-12 items-center rounded-xl border border-amber-500/20 bg-black/20 px-3.5 text-sm text-amber-200/70">
              Завантаження даних обраної гри...
            </div>
          ) : selectedGame ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5">
              <div className="flex items-center gap-3 overflow-hidden">
                <img
                  src={selectedGame.coverUrl}
                  alt={selectedGame.title}
                  className="h-11 w-16 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-amber-50">
                    {selectedGame.title}
                  </p>
                  <p className="truncate text-xs text-slate-600 dark:text-amber-200/70">
                    {selectedGame.developer}
                    {selectedGame.genre?.name ? ' • ' + selectedGame.genre.name : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClearGame}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-500/30 px-2.5 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-500/20 dark:text-amber-300"
              >
                <X className="h-3.5 w-3.5" />
                <span>Змінити</span>
              </button>
            </div>
          ) : (
            <div ref={dropdownRef} className="relative">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-amber-200/50" />
                <input
                  type="text"
                  value={searchTerm}
                  onFocus={() => setIsDropdownOpen(true)}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setIsDropdownOpen(true);
                  }}
                  placeholder="Введіть назву гри для пошуку по каталогу та Steam..."
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white pr-3.5 pl-10 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-white/15 dark:bg-[#1c130c] dark:text-amber-50"
                />
              </div>

              {isDropdownOpen && (
                <div className="absolute z-30 mt-1.5 max-h-72 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-amber-500/25 dark:bg-[#18110b]">
                  {gamesSearchQuery.isFetching ? (
                    <div className="p-4 text-center text-xs text-slate-500 dark:text-amber-200/60">
                      Пошук ігор у базі та Steam...
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-500 dark:text-amber-200/60">
                      Ігор за запитом не знайдено
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-white/5">
                      {searchResults.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() =>
                            handleSelectGame({
                              id: g.id,
                              title: g.title,
                              developer: g.developer,
                              coverUrl: g.coverUrl,
                              genre: g.genre,
                            })
                          }
                          className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-amber-500/10"
                        >
                          <img
                            src={g.coverUrl}
                            alt={g.title}
                            className="h-10 w-14 shrink-0 rounded-md object-cover bg-stone-900"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-amber-50">
                              {g.title}
                            </p>
                            <p className="truncate text-xs text-slate-500 dark:text-amber-200/60">
                              {g.developer}
                              {g.genre?.name ? ' • ' + g.genre.name : ''}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Статус проходження" error={errors.status?.message}>
            <select
              {...register('status')}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-[#1c130c]"
            >
              <option value="PLAYING">Граю зараз</option>
              <option value="COMPLETED">Пройдено</option>
              <option value="BACKLOG">У планах</option>
              <option value="DROPPED">Кинуто</option>
              <option value="WISHLIST">Бажане</option>
            </select>
          </FormField>

          <FormField label="Платформа" error={errors.platform?.message}>
            <Input placeholder="PC, PS5, Steam Deck OLED..." {...register('platform')} />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Награно годин" error={errors.hoursPlayed?.message}>
            <Input type="number" step="0.5" placeholder="25" {...register('hoursPlayed')} />
          </FormField>

          <FormField label="Ваша оцінка 0–10 (необов'язково)" error={errors.rating?.message}>
            <Input type="number" step="0.1" placeholder="9.5" {...register('rating')} />
          </FormField>
        </div>

        <FormField label="Особисті нотатки (необов'язково)" error={errors.notes?.message}>
          <textarea
            rows={3}
            placeholder="Враження від сюжету, складності босів або оптимізації..."
            {...register('notes')}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-white/15 dark:bg-[#1c130c]"
          />
        </FormField>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={() => navigate('/logs')}>
            Скасувати
          </Button>
          <Button type="submit" isLoading={saveMutation.isPending}>
            {isEditMode ? 'Оновити запис' : 'Зберегти у щоденник'}
          </Button>
        </div>
      </form>
    </div>
  );
}