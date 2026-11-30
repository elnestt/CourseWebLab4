import { Link, useNavigate, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, Clock, Heart, Plus, Shield, Star, Trophy } from 'lucide-react';
import toast from 'react-hot-toast';
import { usersService } from '@/services/users.service';
import { favoritesService } from '@/services/favorites.service';
import { useAuthStore } from '@/stores/authStore';
import { getErrorMessage } from '@/utils/error';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import ErrorAlert from '@/components/common/ErrorAlert';
import Skeleton from '@/components/common/Skeleton';

export default function UserPublicProfilePage() {
  const { id } = useParams();
  const userId = Number(id);
  const currentUser = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: ['public-profile', userId],
    queryFn: () => usersService.getById(userId),
    enabled: Number.isFinite(userId),
  });

  const myFavoritesQuery = useQuery({
    queryKey: ['favorites'],
    queryFn: favoritesService.getAll,
    enabled: Boolean(currentUser),
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: favoritesService.toggle,
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ['favorites'] });
      toast.success(res.isFavorite ? 'Додано у ваші улюблені' : 'Видалено з ваших улюблених');
    },
  });

  if (profileQuery.isPending) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Skeleton className="h-44 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <ErrorAlert
        title="Профіль гравця не знайдено"
        message={profileQuery.isError ? getErrorMessage(profileQuery.error) : 'Користувача не існує'}
        onRetry={() => profileQuery.refetch()}
      />
    );
  }

  const player = profileQuery.data;
  const isOwnProfile = currentUser?.id === player.id;
  const myFavIds = myFavoritesQuery.data?.favoriteIds ?? [];
  const initials = player.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleToggleFavorite = (gameId: number) => {
    if (!currentUser) {
      toast('Увійдіть в акаунт, щоб додавати улюблені ігри');
      navigate('/login');
      return;
    }
    toggleFavoriteMutation.mutate(gameId);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <Breadcrumbs
        items={[
          { label: 'Вітрина', to: '/' },
          { label: 'Гравці', to: '/players' },
          { label: player.name },
        ]}
      />

      <div className="mb-6 flex flex-col justify-between gap-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-start sm:p-8 dark:border-white/10 dark:bg-[#1c130c]">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 text-xl font-extrabold text-white shadow-md shadow-primary-600/30">
            {initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold">{player.name}</h1>
              <Badge variant={player.role === 'ADMIN' ? 'primary' : 'neutral'}>
                <Shield className="h-3 w-3" />
                <span>{player.role}</span>
              </Badge>
              {isOwnProfile && <Badge variant="success">Це ваш профіль</Badge>}
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-amber-100/85">
              {player.bio || 'Користувач ще не додав інформацію про себе.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 gap-2">
          <Link to="/players">
            <Button size="sm" variant="secondary">
              <ArrowLeft className="h-4 w-4" />
              <span>Усі гравці</span>
            </Button>
          </Link>
          {isOwnProfile && (
            <Link to="/settings">
              <Button size="sm">Редагувати свій профіль</Button>
            </Link>
          )}
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-[#1c130c]">
          <div className="flex items-center justify-between text-amber-200/70">
            <span className="text-xs font-semibold uppercase">Грає зараз</span>
            <BookOpen className="h-4 w-4 text-primary-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{player.stats.playing}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-[#1c130c]">
          <div className="flex items-center justify-between text-amber-200/70">
            <span className="text-xs font-semibold uppercase">Пройдено ігор</span>
            <Trophy className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-500">{player.stats.completed}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-[#1c130c]">
          <div className="flex items-center justify-between text-amber-200/70">
            <span className="text-xs font-semibold uppercase">Награно годин</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-500">{player.stats.totalHours} год.</p>
        </div>
      </div>

      <section className="mb-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#1c130c]">
        <div className="mb-5 flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
            <Heart className="h-5 w-5 fill-current" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold">Улюблені ігри гравця</h2>
            <p className="text-xs text-slate-500 dark:text-amber-200/70">
              Обрана колекція ({player.favoriteGames.length})
            </p>
          </div>
        </div>

        {player.favoriteGames.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-white/15">
            У цього гравця ще немає доданих улюблених ігор.
          </p>
        ) : player.favoriteGames.length === 1 ? (
          (() => {
            const game = player.favoriteGames[0];
            const isMyFav = myFavIds.includes(game.id);
            return (
              <div className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-50/70 md:flex-row dark:border-white/10 dark:bg-white/[0.03]">
                <img
                  src={game.coverUrl}
                  alt={game.title}
                  className="h-56 w-full shrink-0 object-cover md:h-auto md:w-80 lg:w-96"
                />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="primary">{game.genre?.name ?? 'Гра'}</Badge>
                      <Badge variant="success">
                        <Star className="h-3 w-3 fill-current" />
                        <span>{(game.rating ?? game.averageRating ?? 0).toFixed(1)} / 10</span>
                      </Badge>
                    </div>
                    <Link
                      to={`/game/${game.id}`}
                      className="mt-3 block text-2xl font-extrabold hover:text-primary-500"
                    >
                      {game.title}
                    </Link>
                    <p className="text-xs font-medium text-slate-500">{game.developer}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-amber-100/85">
                      {game.description}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-slate-200/70 pt-4 dark:border-white/10">
                    <Link to={`/game/${game.id}`}>
                      <Button size="sm" variant="secondary">
                        Детальніше про гру
                      </Button>
                    </Link>
                    <Button size="sm" variant="outline" onClick={() => handleToggleFavorite(game.id)}>
                      <Heart className={`h-3.5 w-3.5 ${isMyFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                      <span>{isMyFav ? 'У ваших улюблених' : 'Собі в улюблені'}</span>
                    </Button>
                  </div>
                </div>
              </div>
            );
          })()
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {player.favoriteGames.map((game) => (
              <Link
                key={game.id}
                to={`/game/${game.id}`}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/60 transition hover:border-primary-500/50 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <img src={game.coverUrl} alt={game.title} className="h-36 w-full object-cover" />
                <div className="p-4">
                  <Badge variant="primary">{game.genre?.name}</Badge>
                  <h3 className="mt-2 font-bold">{game.title}</h3>
                  <p className="text-xs text-slate-500">{game.developer}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#1c130c]">
        <h2 className="mb-4 text-lg font-extrabold">Останні проходження гравця</h2>
        {player.recentLogs.length === 0 ? (
          <p className="text-sm text-slate-500">Записів у щоденнику поки немає.</p>
        ) : (
          <div className="space-y-3">
            {player.recentLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 p-4 sm:flex-row sm:items-center dark:border-white/10"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={log.game?.coverUrl ?? '/blood-of-dawn.jpg'}
                    alt={log.game?.title ?? 'Гра'}
                    className="h-12 w-18 rounded-xl object-cover"
                  />
                  <div>
                    <Link
                      to={`/game/${log.gameId}`}
                      className="font-bold hover:text-primary-500"
                    >
                      {log.game?.title ?? `Гра #${log.gameId}`}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {log.platform} • {log.hoursPlayed} год.
                    </p>
                    {log.notes && (
                      <p className="mt-1 text-xs text-slate-600 dark:text-amber-100/85">{log.notes}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="primary">{log.status}</Badge>
                  <Link to={`/logs/create?gameId=${log.gameId}`}>
                    <Button size="sm" variant="ghost">
                      <Plus className="h-3.5 w-3.5" />
                      <span>Собі</span>
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}