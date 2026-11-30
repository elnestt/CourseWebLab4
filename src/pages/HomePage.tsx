import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Clock, Compass, Feather, Heart, ScrollText, Search, Sparkles, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { gamesService } from '@/services/games.service';
import { genresService } from '@/services/genres.service';
import { favoritesService } from '@/services/favorites.service';
import { useAuthStore } from '@/stores/authStore';
import { useDebounce } from '@/hooks/useDebounce';
import { useSocketEvent } from '@/hooks/useSocketEvent';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Skeleton from '@/components/common/Skeleton';

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [selectedGenreId, setSelectedGenreId] = useState<number | undefined>(undefined);
  const debouncedSearch = useDebounce(search, 300);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useSocketEvent('games:changed', () => {
    queryClient.invalidateQueries({ queryKey: ['showcase-games-infinite'] });
  });

  const genresQuery = useQuery({
    queryKey: ['genres'],
    queryFn: genresService.getAll,
    staleTime: 60_000,
  });

  const gamesQuery = useInfiniteQuery({
    queryKey: ['showcase-games-infinite', debouncedSearch, selectedGenreId],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      gamesService.getAll({
        page: pageParam,
        limit: 12,
        search: debouncedSearch || undefined,
        genreId: selectedGenreId,
        sortBy: 'rating',
        order: 'desc',
      }),
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasMore ? lastPage.pagination.page + 1 : undefined,
    staleTime: 30_000,
  });

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && gamesQuery.hasNextPage && !gamesQuery.isFetchingNextPage) {
          gamesQuery.fetchNextPage();
        }
      },
      { rootMargin: '250px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [gamesQuery.hasNextPage, gamesQuery.isFetchingNextPage, gamesQuery.fetchNextPage]);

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

  const favoriteIds = useMemo(
    () => new Set(favoritesQuery.data?.favoriteIds ?? []),
    [favoritesQuery.data]
  );

  const handleToggleFavorite = (gameId: number) => {
    if (!user) {
      toast('Увійдіть до гільдії, щоб закріплювати обрані квести');
      navigate('/login');
      return;
    }
    toggleFavoriteMutation.mutate(gameId);
  };

  const pages = gamesQuery.data?.pages ?? [];
  const games = pages.flatMap((p) => p.data);
  const totalCount = pages[0]?.pagination.total;

  return (
    <div className="space-y-8">
      <section className="quest-board-wood relative overflow-hidden rounded-3xl border-2 border-amber-700/40 p-6 text-amber-50 shadow-2xl sm:p-10">
        <span className="absolute top-3 left-3 h-2.5 w-2.5 rounded-full bg-amber-400/60 shadow-inner" />
        <span className="absolute top-3 right-3 h-2.5 w-2.5 rounded-full bg-amber-400/60 shadow-inner" />
        <span className="absolute bottom-3 left-3 h-2.5 w-2.5 rounded-full bg-amber-400/60 shadow-inner" />
        <span className="absolute bottom-3 right-3 h-2.5 w-2.5 rounded-full bg-amber-400/60 shadow-inner" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/15 px-3.5 py-1 text-xs font-semibold text-amber-200">
              <ScrollText className="h-3.5 w-3.5 text-amber-400" />
              <span>QuestLog • Гільдійська дошка завдань (Live + Infinite Scroll)</span>
            </div>
            <h1 className="font-medieval text-3xl font-bold leading-tight text-amber-50 sm:text-5xl">
              Дошка оголошень та <span className="text-amber-400">сувої великих пригод</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-amber-100/80 sm:text-base">
              Обирай контракти зі скарбниці світу, скріплюй найкращі сувої сургучевою печаткою та
              занотовуй кожну годину свого походу у Журнал квестів.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:min-w-80">
            <div className="rounded-2xl border border-amber-500/30 bg-black/35 p-4 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300/75">
                Сувоїв
              </p>
              <p className="font-medieval mt-1 text-2xl font-bold text-amber-100 sm:text-3xl">
                {totalCount ?? '—'}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-500/30 bg-black/35 p-4 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300/75">
                Шляхів
              </p>
              <p className="font-medieval mt-1 text-2xl font-bold text-amber-100 sm:text-3xl">
                {genresQuery.data?.length ?? '—'}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-500/30 bg-black/35 p-4 text-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300/75">
                Вища слава
              </p>
              <p className="font-medieval mt-1 text-2xl font-bold text-amber-400 sm:text-3xl">
                10.0
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="parchment-card space-y-4 rounded-2xl p-4 sm:p-5">
                <div className="relative">
          <Search className="pointer-events-none absolute top-3.5 left-4 h-4 w-4 text-amber-900/55 dark:text-amber-300/55" />
          <input
            type="text"
            placeholder="Знайти контракт за назвою гри або майстернею розробників..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-full rounded-xl border border-amber-900/25 bg-[#fdf8ee] pr-10 pl-11 text-sm text-[#2b1d12] placeholder:text-amber-900/45 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 dark:border-amber-500/25 dark:bg-[#150e09] dark:text-amber-50 dark:placeholder:text-amber-200/40"
          />

          {debouncedSearch.trim().length >= 2 && (
            <div className="parchment-card absolute top-full left-0 z-30 mt-2 w-full overflow-hidden rounded-2xl border-2 border-amber-600/35 shadow-2xl">
              <div className="border-b border-amber-900/15 bg-amber-900/10 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-amber-900/80 dark:border-amber-500/15 dark:bg-black/30 dark:text-amber-300/80">
                Швидкі результати пошуку («{debouncedSearch.trim()}»)
              </div>
              {games.length === 0 ? (
                <div className="p-4 text-center text-xs text-amber-900/70 dark:text-amber-200/70">
                  Сувоїв за цим запитом не знайдено
                </div>
              ) : (
                <ul className="max-h-64 divide-y divide-amber-900/15 overflow-y-auto dark:divide-amber-500/15">
                  {games.slice(0, 6).map((item) => (
                    <li key={item.id}>
                      <Link
                        to={`/game/${item.id}`}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs transition hover:bg-amber-900/10 dark:hover:bg-amber-500/10"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={item.coverUrl}
                            alt={item.title}
                            className="h-9 w-12 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#2b1d12] dark:text-amber-100">
                              {item.title}
                            </p>
                            <p className="truncate text-[11px] text-amber-900/70 dark:text-amber-300/70">
                              {item.developer} • {item.genre?.name ?? 'Пригода'}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 font-bold text-amber-700 dark:text-amber-400">
                          Читати →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-900/75 dark:text-amber-300/75">
            <Compass className="h-3.5 w-3.5" />
            <span>Гільдії:</span>
          </span>
          <button
            type="button"
            onClick={() => setSelectedGenreId(undefined)}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              selectedGenreId === undefined
                ? 'bg-amber-700 text-amber-50 shadow-xs'
                : 'border border-amber-900/20 bg-amber-900/10 text-amber-950 hover:bg-amber-900/15 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100'
            }`}
          >
            Усі контракти
          </button>
          {(genresQuery.data ?? []).map((genre) => (
            <button
              key={genre.id}
              type="button"
              onClick={() => setSelectedGenreId(genre.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedGenreId === genre.id
                  ? 'bg-amber-700 text-amber-50 shadow-xs'
                  : 'border border-amber-900/20 bg-amber-900/10 text-amber-950 hover:bg-amber-900/15 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100'
              }`}
            >
              {genre.name}
            </button>
          ))}
        </div>
      </section>

      {gamesQuery.isPending ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-96 rounded-2xl" />
          ))}
        </div>
      ) : games.length === 0 ? (
        <div className="parchment-card rounded-2xl p-12 text-center">
          <Sparkles className="mx-auto mb-2 h-8 w-8 text-amber-600" />
          <p className="font-medieval text-xl font-bold">На дошці не знайдено таких сувоїв</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {games.map((game) => {
              const isFav = favoriteIds.has(game.id);
              const score = game.rating ?? game.averageRating ?? 0;

              return (
                <article
                  key={game.id}
                  className="parchment-card group flex flex-col justify-between overflow-hidden rounded-2xl transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 left-1/2 z-20 h-3 w-3 -translate-x-1/2 rounded-full border border-stone-400/60 bg-gradient-to-br from-stone-500 to-stone-900 shadow-md"
                  />

                  <div>
                    <div className="relative h-48 w-full overflow-hidden border-b border-amber-900/25 bg-stone-900">
                      <img
                        src={game.coverUrl}
                        alt={game.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1c130c] via-transparent to-black/35" />

                      <div className="absolute top-3 left-3">
                        <Badge variant="primary">{game.genre?.name ?? 'Пригода'}</Badge>
                      </div>

                      <div className="absolute top-3 right-3 flex items-center gap-2">
                        <span className="wax-seal inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold text-amber-100">
                          <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
                          <span>{score.toFixed(1)}</span>
                        </span>

                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(game.id)}
                          aria-label={isFav ? 'Зняти печатку обраного' : 'Скріпити сувій печаткою'}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-amber-300/35 bg-black/55 text-amber-100 transition hover:scale-105 hover:bg-red-900/80"
                        >
                          <Heart
                            className={`h-4 w-4 ${isFav ? 'fill-red-500 text-red-500' : ''}`}
                          />
                        </button>
                      </div>

                      <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5 text-xs font-medium text-amber-200">
                        <Clock className="h-3.5 w-3.5 text-amber-400" />
                        <span>~{game.mainStoryHours} год. походу</span>
                      </div>
                    </div>

                    <div className="p-5">
                      <Link
                        to={`/game/${game.id}`}
                        className="font-medieval block text-xl font-bold leading-snug text-[#2b1d12] transition hover:text-amber-700 dark:text-amber-50 dark:hover:text-amber-400"
                      >
                        {game.title}
                      </Link>
                      <p className="mt-0.5 text-xs font-semibold text-amber-800/80 dark:text-amber-300/75">
                        Майстерня: {game.developer}
                      </p>
                      <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#463120] dark:text-amber-100/75">
                        {game.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-amber-900/15 px-5 py-3.5 dark:border-amber-500/15">
                    <Link
                      to={`/logs/create?gameId=${game.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 transition hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300"
                    >
                      <Feather className="h-3.5 w-3.5" />
                      <span>Взяти квест</span>
                    </Link>
                    <Link to={`/game/${game.id}`}>
                      <Button size="sm" variant="secondary">
                        Читати сувій
                      </Button>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Елемент-«сторож» для нескінченного прокручування */}
          <div ref={sentinelRef} className="flex justify-center py-4">
            {gamesQuery.isFetchingNextPage ? (
              <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                Розгортаємо наступні сувої з архіву...
              </span>
            ) : gamesQuery.hasNextPage ? (
              <Button size="sm" variant="secondary" onClick={() => gamesQuery.fetchNextPage()}>
                Завантажити ще сувої
              </Button>
            ) : (
              <span className="text-xs text-amber-900/60 dark:text-amber-200/55">
                Усі доступні сувої на дошці показано ({games.length})
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}