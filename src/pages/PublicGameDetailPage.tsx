import { Link, useNavigate, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Clock, Feather, Heart, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { gamesService } from '@/services/games.service';
import { favoritesService } from '@/services/favorites.service';
import { useAuthStore } from '@/stores/authStore';
import { getErrorMessage } from '@/utils/error';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import ErrorAlert from '@/components/common/ErrorAlert';
import Skeleton from '@/components/common/Skeleton';

export default function PublicGameDetailPage() {
  const { id } = useParams();
  const gameId = Number(id);
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const gameQuery = useQuery({
    queryKey: ['games', gameId],
    queryFn: () => gamesService.getById(gameId),
    enabled: Number.isFinite(gameId),
  });

  const favoritesQuery = useQuery({
    queryKey: ['favorites'],
    queryFn: favoritesService.getAll,
    enabled: Boolean(user),
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: favoritesService.toggle,
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ['favorites'] });
      toast.success(
        res.isFavorite ? 'Сувій скріплено печаткою в обраному' : 'Печатку знято з сувою'
      );
    },
  });

  if (gameQuery.isPending) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-80 w-full rounded-3xl" />
      </div>
    );
  }

  if (gameQuery.isError || !gameQuery.data) {
    return (
      <ErrorAlert
        title="Сувій не знайдено в архівах"
        message={gameQuery.isError ? getErrorMessage(gameQuery.error) : 'Запис відсутній'}
        onRetry={() => gameQuery.refetch()}
      />
    );
  }

  const game = gameQuery.data;
  const isFav = (favoritesQuery.data?.favoriteIds ?? []).includes(game.id);

  const handleToggleFavorite = () => {
    if (!user) {
      toast('Увійдіть до гільдії, щоб скріплювати обрані квести');
      navigate('/login');
      return;
    }
    toggleFavoriteMutation.mutate(game.id);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Breadcrumbs items={[{ label: 'Дошка квестів', to: '/' }, { label: game.title }]} />

      <div className="parchment-card overflow-hidden rounded-3xl">
        <div className="relative h-64 w-full bg-stone-950 sm:h-80">
          <img src={game.coverUrl} alt={game.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#18110b] via-[#18110b]/45 to-transparent" />
          <div className="absolute right-6 bottom-6 left-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge variant="primary">{game.genre?.name}</Badge>
              <h1 className="font-medieval mt-2 text-3xl font-bold text-amber-50 sm:text-4xl">
                {game.title}
              </h1>
              <p className="text-sm text-amber-200/85">
                Майстерня: <span className="font-semibold text-white">{game.developer}</span> • Літопис:{' '}
                {new Date(game.releaseDate).toLocaleDateString('uk-UA')}
              </p>
            </div>
            <span className="wax-seal inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold text-amber-100">
              <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
              <span>{(game.rating ?? game.averageRating ?? 0).toFixed(1)} / 10</span>
            </span>
          </div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-amber-900/20 bg-amber-900/5 p-4 dark:border-amber-500/20 dark:bg-black/25">
              <p className="text-xs font-bold uppercase text-amber-900/65 dark:text-amber-300/65">
                Основний похід
              </p>
              <p className="font-medieval mt-1 flex items-center gap-1.5 text-2xl font-bold">
                <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>~{game.mainStoryHours} год.</span>
              </p>
            </div>
            <div className="rounded-2xl border border-amber-900/20 bg-amber-900/5 p-4 dark:border-amber-500/20 dark:bg-black/25">
              <p className="text-xs font-bold uppercase text-amber-900/65 dark:text-amber-300/65">
                Повна зачистка
              </p>
              <p className="font-medieval mt-1 text-2xl font-bold text-amber-700 dark:text-amber-400">
                {game.completionistHours ? `~${game.completionistHours} год.` : '—'}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-900/20 bg-amber-900/5 p-4 dark:border-amber-500/20 dark:bg-black/25">
              <p className="text-xs font-bold uppercase text-amber-900/65 dark:text-amber-300/65">
                Спорядження
              </p>
              <p className="mt-1 text-sm font-bold">
                {game.platforms?.length ? game.platforms.join(', ') : 'PC'}
              </p>
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-900/70 dark:text-amber-300/70">
              Зміст контракту
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-[#3a2718] dark:text-amber-100/85">
              {game.description}
            </p>
          </div>

          <div className="flex flex-wrap justify-between gap-3 border-t border-amber-900/20 pt-5 dark:border-amber-500/20">
            <Link to="/">
              <Button variant="secondary">
                <ArrowLeft className="h-4 w-4" />
                <span>На дошку оголошень</span>
              </Button>
            </Link>
            <div className="flex flex-wrap gap-2.5">
              <Button variant="outline" onClick={handleToggleFavorite}>
                <Heart className={`h-4 w-4 ${isFav ? 'fill-red-600 text-red-600' : ''}`} />
                <span>{isFav ? 'Скріплено печаткою' : 'Скріпити печаткою'}</span>
              </Button>
              <Link to={`/logs/create?gameId=${game.id}`}>
                <Button>
                  <Feather className="h-4 w-4" />
                  <span>Записати у Журнал квестів</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}