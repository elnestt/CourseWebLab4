import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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

export default function LogFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const preselectedGameId = searchParams.get('gameId') ?? '';

  const isEditMode = Boolean(id);
  const logId = Number(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const gamesQuery = useQuery({
    queryKey: ['games', 'select-options'],
    queryFn: () => gamesService.getAll({ page: 1, limit: 500, sortBy: 'title', order: 'asc' }),
  });

  const existingLogQuery = useQuery({
    queryKey: ['logs', logId],
    queryFn: () => logsService.getById(logId),
    enabled: isEditMode && Number.isFinite(logId),
  });

  const {
    register,
    handleSubmit,
    reset,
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
    }
  }, [existingLogQuery.data, reset]);

  const saveMutation = useMutation({
    mutationFn: (data: GameLogFormData) =>
      isEditMode ? logsService.update(logId, data) : logsService.create(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['logs'] });
      toast.success(isEditMode ? 'Запис у щоденнику оновлено' : 'Гру додано у щоденник');
      navigate('/logs');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Помилка збереження запису')),
  });

  if (isEditMode && existingLogQuery.isPending) {
    return <Skeleton className="h-96 w-full rounded-3xl" />;
  }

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
          <select
            {...register('gameId')}
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-[#1c130c]"
          >
            <option value="">Оберіть гру...</option>
            {(gamesQuery.data?.data ?? []).map((game) => (
              <option key={game.id} value={game.id}>
                {game.title} ({game.developer})
              </option>
            ))}
          </select>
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