import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { gamesService } from '@/services/games.service';
import { getErrorMessage } from '@/utils/error';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import ErrorAlert from '@/components/common/ErrorAlert';
import Skeleton from '@/components/common/Skeleton';

export default function GameDetailPage() {
  const { id } = useParams();
  const gameId = Number(id);

  const {
    data: game,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['games', gameId],
    queryFn: () => gamesService.getById(gameId),
    enabled: Number.isFinite(gameId),
  });

  if (isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-72 w-full rounded-3xl" />
      </div>
    );
  }

  if (isError || !game) {
    return (
      <ErrorAlert
        title="Гру не знайдено"
        message={isError ? getErrorMessage(error) : 'Запис із вказаним ідентифікатором відсутній'}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Головна', to: '/' },
          { label: 'Каталог ігор', to: '/games' },
          { label: game.title },
        ]}
      />

      <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-lg dark:border-white/10 dark:bg-[#1c130c]">
        <div className="relative h-64 w-full bg-slate-900 sm:h-80">
          <img src={game.coverUrl} alt={game.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111522] via-[#111522]/40 to-transparent" />
          <div className="absolute right-6 bottom-6 left-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge variant="primary">{game.genre?.name}</Badge>
              <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-4xl">{game.title}</h1>
              <p className="text-sm text-amber-100/85">
                Розробник: <span className="font-semibold text-white">{game.developer}</span> •
                Реліз: {new Date(game.releaseDate).toLocaleDateString('uk-UA')}
              </p>
            </div>
            <Badge variant="success" className="px-3.5 py-1.5 text-sm">
              Рейтинг {(game.rating ?? game.averageRating ?? 0).toFixed(1)} / 10
            </Badge>
          </div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
              <p className="text-xs uppercase text-amber-200/70">Основний сюжет</p>
              <p className="mt-1 text-xl font-extrabold">{game.mainStoryHours} год.</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
              <p className="text-xs uppercase text-amber-200/70">На 100% (Платина)</p>
              <p className="mt-1 text-xl font-extrabold text-primary-600 dark:text-primary-400">
                {game.completionistHours ? `${game.completionistHours} год.` : '—'}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
              <p className="text-xs uppercase text-amber-200/70">Платформи</p>
              <p className="mt-1 text-sm font-bold">
                {game.platforms?.length ? game.platforms.join(', ') : 'PC / Консолі'}
              </p>
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-200/70">
              Опис гри
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-amber-100/85">
              {game.description}
            </p>
          </div>

          <div className="flex flex-wrap justify-between gap-3 border-t border-slate-200/80 pt-5 dark:border-white/10">
            <Link to="/games">
              <Button variant="secondary">← Назад до каталогу</Button>
            </Link>
            <div className="flex gap-2.5">
              <Link to={`/logs/create?gameId=${game.id}`}>
                <Button variant="outline">+ Додати у щоденник</Button>
              </Link>
              <Link to={`/games/${game.id}/edit`}>
                <Button>Редагувати гру</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
