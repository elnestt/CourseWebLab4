import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { gameSchema, type GameFormData, type GameFormInput } from '@/schemas/game.schema';
import { gamesService } from '@/services/games.service';
import { getErrorMessage } from '@/utils/error';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import FormField from '@/components/common/FormField';
import Skeleton from '@/components/common/Skeleton';

export default function GameFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const gameId = Number(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const genresQuery = useQuery({
    queryKey: ['genres'],
    queryFn: gamesService.getGenres,
  });

  const existingGameQuery = useQuery({
    queryKey: ['games', gameId],
    queryFn: () => gamesService.getById(gameId),
    enabled: isEditMode && Number.isFinite(gameId),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GameFormInput, unknown, GameFormData>({
    resolver: zodResolver(gameSchema),
    defaultValues: {
      rating: '9.0',
      mainStoryHours: '20',
      releaseDate: new Date().toISOString().slice(0, 10),
    },
  });

  useEffect(() => {
    if (existingGameQuery.data) {
      const g = existingGameQuery.data;
      reset({
        title: g.title,
        developer: g.developer,
        genreId: String(g.genreId),
        releaseDate: g.releaseDate.slice(0, 10),
        rating: String(g.rating ?? g.averageRating ?? 0),
        mainStoryHours: String(g.mainStoryHours),
        completionistHours: g.completionistHours ? String(g.completionistHours) : '',
        coverUrl: g.coverUrl,
        description: g.description,
      });
    }
  }, [existingGameQuery.data, reset]);

  const saveMutation = useMutation({
    mutationFn: (data: GameFormData) =>
      isEditMode ? gamesService.update(gameId, data) : gamesService.create(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['games'] });
      toast.success(isEditMode ? 'Дані гри оновлено' : 'Нову гру додано до каталогу');
      navigate('/games');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Помилка збереження гри')),
  });

  if (isEditMode && existingGameQuery.isPending) {
    return <Skeleton className="h-96 w-full rounded-3xl" />;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Breadcrumbs
        items={[
          { label: 'Головна', to: '/' },
          { label: 'Каталог ігор', to: '/games' },
          { label: isEditMode ? 'Редагування гри' : 'Нова гра' },
        ]}
      />

      <h1 className="mb-6 text-2xl font-extrabold sm:text-3xl">
        {isEditMode ? 'Редагування відеогри' : 'Додавання нової відеогри'}
      </h1>

      <form
        onSubmit={handleSubmit((data) => saveMutation.mutate(data))}
        noValidate
        className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#111522]"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Назва гри" error={errors.title?.message}>
            <Input placeholder="Blood of Dawn" {...register('title')} />
          </FormField>

          <FormField label="Розробник" error={errors.developer?.message}>
            <Input placeholder="FairInteractive" {...register('developer')} />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Жанр" error={errors.genreId?.message}>
            <select
              {...register('genreId')}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-white/15 dark:bg-[#0d111d]"
            >
              <option value="">Оберіть жанр...</option>
              {(genresQuery.data ?? []).map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Дата релізу" error={errors.releaseDate?.message}>
            <Input type="date" {...register('releaseDate')} />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField label="Рейтинг (0–10)" error={errors.rating?.message}>
            <Input type="number" step="0.1" placeholder="9.5" {...register('rating')} />
          </FormField>

          <FormField label="Сюжет (год.)" error={errors.mainStoryHours?.message}>
            <Input type="number" placeholder="28" {...register('mainStoryHours')} />
          </FormField>

          <FormField label="На 100% (необов'язково)" error={errors.completionistHours?.message}>
            <Input type="number" placeholder="55" {...register('completionistHours')} />
          </FormField>
        </div>

        <FormField
          label="URL обкладинки (необов'язково)"
          hint="Залиште порожнім для використання стандартного арту"
          error={errors.coverUrl?.message}
        >
          <Input placeholder="/blood-of-dawn.jpg або https://..." {...register('coverUrl')} />
        </FormField>

        <FormField label="Опис гри" error={errors.description?.message}>
          <textarea
            rows={4}
            placeholder="Опишіть сюжет, сеттинг та ключові механіки гри..."
            {...register('description')}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-white/15 dark:bg-[#0d111d]"
          />
        </FormField>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={() => navigate('/games')}>
            Скасувати
          </Button>
          <Button type="submit" isLoading={saveMutation.isPending}>
            {isEditMode ? 'Зберегти зміни' : 'Створити гру'}
          </Button>
        </div>
      </form>
    </div>
  );
}
