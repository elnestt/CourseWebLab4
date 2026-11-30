import { useState } from 'react';
import { Link } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Clock, Heart, Mail, Plus, Settings, Shield, Trash2, Trophy } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';
import { logsService } from '@/services/logs.service';
import { gamesService } from '@/services/games.service';
import { favoritesService } from '@/services/favorites.service';
import { useDebounce } from '@/hooks/useDebounce';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const debouncedPickerSearch = useDebounce(pickerSearch, 250);

  const logsQuery = useQuery({
    queryKey: ['logs', 'profile-summary'],
    queryFn: () => logsService.getAll({ page: 1, limit: 100 }),
  });

  const pickerGamesQuery = useQuery({
    queryKey: ['games', 'favorites-picker', debouncedPickerSearch],
    queryFn: () =>
      gamesService.getAll({
        page: 1,
        limit: 30,
        search: debouncedPickerSearch || undefined,
      }),
    enabled: isAddModalOpen,
  });

  const favoritesQuery = useQuery({
    queryKey: ['favorites'],
    queryFn: favoritesService.getAll,
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: favoritesService.toggle,
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ['favorites'] });
      toast.success(res.isFavorite ? 'Додано до улюблених ігор' : 'Прибрано з улюблених');
    },
  });

  const logs = logsQuery.data?.data ?? [];
  const totalHours = logs.reduce((acc, item) => acc + item.hoursPlayed, 0);
  const completed = logs.filter((item) => item.status === 'COMPLETED').length;
  const playing = logs.filter((item) => item.status === 'PLAYING').length;

  const favoriteIds = favoritesQuery.data?.favoriteIds ?? [];
  const favoriteGames = favoritesQuery.data?.games ?? [];

  const availableToAdd = (pickerGamesQuery.data?.data ?? []).filter(
    (g) => !favoriteIds.includes(g.id)
  );

  const initials = (user?.name ?? 'GT')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-5xl">
      <Breadcrumbs items={[{ label: 'Вітрина', to: '/' }, { label: 'Профіль гравця' }]} />

      <div className="mb-6 flex flex-col justify-between gap-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-start sm:p-8 dark:border-white/10 dark:bg-[#1c130c]">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-600 text-xl font-extrabold text-white shadow-md shadow-primary-600/30">
            {initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold">{user?.name}</h1>
              <Badge variant="primary">
                <Shield className="h-3 w-3" />
                <span>{user?.role ?? 'USER'}</span>
              </Badge>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-amber-200/70">
              <Mail className="h-4 w-4" />
              <span>{user?.email}</span>
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-amber-100/85">
              {user?.bio
                ? user.bio
                : 'Опис профілю ще не заповнено. Ви можете додати інформацію про себе у налаштуваннях.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link to="/settings">
            <Button variant="secondary">
              <Settings className="h-4 w-4" />
              <span>Налаштування</span>
            </Button>
          </Link>
          <Link to="/logs/create">
            <Button>
              <Plus className="h-4 w-4" />
              <span>Запис у щоденник</span>
            </Button>
          </Link>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-[#1c130c]">
          <div className="flex items-center justify-between text-amber-200/70">
            <span className="text-xs font-semibold uppercase">Граю зараз</span>
            <BookOpen className="h-4 w-4 text-primary-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{playing}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-[#1c130c]">
          <div className="flex items-center justify-between text-amber-200/70">
            <span className="text-xs font-semibold uppercase">Пройдено ігор</span>
            <Trophy className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-500">{completed}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-[#1c130c]">
          <div className="flex items-center justify-between text-amber-200/70">
            <span className="text-xs font-semibold uppercase">Награно годин</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-500">{totalHours} год.</p>
        </div>
      </div>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#1c130c]">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
              <Heart className="h-5 w-5 fill-current" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold">Улюблені ігри</h2>
              <p className="text-xs text-slate-500 dark:text-amber-200/70">
                Ваша добірка найкращих тайтлів у профілі ({favoriteGames.length})
              </p>
            </div>
          </div>

          <Button size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>Додати улюблену гру</span>
          </Button>
        </div>

        {favoriteGames.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-white/15">
            У вас ще немає улюблених ігор. Натисніть «Додати улюблену гру» або поставте сердечко на Вітрині.
          </div>
        ) : favoriteGames.length === 1 ? (
          (() => {
            const game = favoriteGames[0];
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
                        Рейтинг {(game.rating ?? game.averageRating ?? 0).toFixed(1)} / 10
                      </Badge>
                    </div>
                    <h3 className="mt-3 text-2xl font-extrabold">{game.title}</h3>
                    <p className="text-xs font-medium text-slate-500 dark:text-amber-200/70">
                      {game.developer} • ~{game.mainStoryHours} год.
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-amber-100/85">
                      {game.description}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-4 dark:border-white/10">
                    <Link to={`/logs/create?gameId=${game.id}`}>
                      <Button size="sm" variant="secondary">
                        <Plus className="h-3.5 w-3.5" />
                        <span>Додати у щоденник</span>
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => toggleFavoriteMutation.mutate(game.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Прибрати з улюблених</span>
                    </Button>
                  </div>
                </div>
              </div>
            );
          })()
        ) : (
          <div
            className={`grid grid-cols-1 gap-4 ${
              favoriteGames.length === 2 ? 'md:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {favoriteGames.map((game) => (
              <div
                key={game.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/60 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <img src={game.coverUrl} alt={game.title} className="h-40 w-full object-cover" />
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="primary">{game.genre?.name ?? 'Гра'}</Badge>
                    <Badge variant="success">
                      Рейтинг {(game.rating ?? game.averageRating ?? 0).toFixed(1)}
                    </Badge>
                  </div>
                  <h3 className="mt-2 font-bold">{game.title}</h3>
                  <p className="text-xs text-slate-500">{game.developer}</p>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs text-slate-600 dark:text-amber-100/85">
                    {game.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 dark:border-white/10">
                    <Link to={`/logs/create?gameId=${game.id}`}>
                      <Button size="sm" variant="ghost">
                        У щоденник
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => toggleFavoriteMutation.mutate(game.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Прибрати</span>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {isAddModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsAddModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#1c130c]"
          >
            <h3 className="text-lg font-extrabold">Додати гру до улюблених</h3>
            <p className="mt-1 text-xs text-slate-500">
              Пошук по всьому каталогу FreeToGame API (400+ ігор)
            </p>

            <div className="mt-4">
              <Input
                placeholder="Введіть назву гри або студію..."
                value={pickerSearch}
                onChange={(e) => setPickerSearch(e.target.value)}
              />
            </div>

            <div className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1">
              {pickerGamesQuery.isPending ? (
                <p className="py-6 text-center text-xs text-slate-500">Пошук ігор...</p>
              ) : availableToAdd.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  Нічого не знайдено або ці ігри вже в улюблених.
                </p>
              ) : (
                availableToAdd.map((game) => (
                  <div
                    key={game.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-2.5 dark:border-white/10"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={game.coverUrl}
                        alt={game.title}
                        className="h-10 w-14 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{game.title}</p>
                        <p className="truncate text-xs text-slate-500">
                          {game.genre?.name} • {game.developer}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => toggleFavoriteMutation.mutate(game.id)}
                    >
                      <Heart className="h-3.5 w-3.5" />
                      <span>Додати</span>
                    </Button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
                Готово
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}