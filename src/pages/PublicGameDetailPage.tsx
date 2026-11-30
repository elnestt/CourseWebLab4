import { useState, type FormEvent } from 'react';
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

interface GameLogItem {
  id: number | string;
  userId?: number | string;
  user?: { id?: number | string; name?: string; role?: string };
  gameId: number | string;
  status?: string;
  rating?: number;
  hoursPlayed?: number;
  platform?: string;
  notes?: string;
  updatedAt?: string;
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

function getAuthToken(): string | null {
  const state = useAuthStore.getState() as unknown as Record<string, unknown>;
  if (typeof state?.accessToken === 'string') return state.accessToken;
  if (typeof state?.token === 'string') return state.token;
  const tokens = state?.tokens as Record<string, unknown> | undefined;
  if (typeof tokens?.accessToken === 'string') return tokens.accessToken;
  return localStorage.getItem('accessToken') || localStorage.getItem('token');
}

async function fetchGameLogs(gameId: number): Promise<GameLogItem[]> {
  const res = await fetch(`${API_BASE}/games/${gameId}/logs`);
  if (!res.ok) throw new Error('Не вдалося завантажити нотатки гравців');
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

async function createGameComment(payload: {
  gameId: number;
  notes: string;
  rating?: number;
}): Promise<GameLogItem> {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE}/logs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      gameId: payload.gameId,
      status: 'PLAYING',
      rating: payload.rating ?? 10,
      hoursPlayed: 0,
      platform: 'PC',
      notes: payload.notes,
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => null);
    throw new Error(errData?.error || 'Не вдалося зберегти коментар');
  }
  return res.json();
}

export default function PublicGameDetailPage() {
  const { id } = useParams();
  const gameId = Number(id);
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [commentText, setCommentText] = useState('');
  const [commentRating, setCommentRating] = useState<number>(10);
  const [formError, setFormError] = useState<string | null>(null);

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

  const logsQuery = useQuery({
    queryKey: ['games', gameId, 'logs'],
    queryFn: () => fetchGameLogs(gameId),
    enabled: Number.isFinite(gameId) && Boolean(gameQuery.data),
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

  const addCommentMutation = useMutation({
    mutationFn: createGameComment,
    onSuccess: () => {
      setCommentText('');
      setFormError(null);
      queryClient.invalidateQueries({ queryKey: ['games', gameId, 'logs'] });
      queryClient.invalidateQueries({ queryKey: ['logs'] });
      toast.success('Запис додано до літопису!');
    },
    onError: (err) => {
      setFormError(getErrorMessage(err));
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
  const visibleLogs = (logsQuery.data ?? []).filter((log) => Boolean(log.notes?.trim()));

  const handleToggleFavorite = () => {
    if (!user) {
      toast('Увійдіть до гільдії, щоб скріплювати обрані квести');
      navigate('/login');
      return;
    }
    toggleFavoriteMutation.mutate(game.id);
  };

  const handleSubmitComment = (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast('Увійдіть до гільдії, щоб залишити запис');
      navigate('/login');
      return;
    }
    const trimmed = commentText.trim();
    if (!trimmed) {
      setFormError('Введіть текст нотатки');
      return;
    }
    setFormError(null);
    addCommentMutation.mutate({
      gameId,
      notes: trimmed,
      rating: commentRating,
    });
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

          <div className="space-y-4 border-t border-amber-900/20 pt-6 dark:border-amber-500/20">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-900/70 dark:text-amber-300/70">
              Літопис мандрівників ({visibleLogs.length})
            </h2>

            <form
              onSubmit={handleSubmitComment}
              className="space-y-3 rounded-2xl border border-amber-900/20 bg-amber-900/5 p-4 dark:border-amber-500/20 dark:bg-black/25"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="game-comment"
                  className="text-xs font-bold uppercase text-amber-900/65 dark:text-amber-300/65"
                >
                  Залишити слід у літописі
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#3a2718] dark:text-amber-100/80">
                  <span>Оцінка:</span>
                  <select
                    value={commentRating}
                    onChange={(e) => setCommentRating(Number(e.target.value))}
                    className="rounded-lg border border-amber-900/20 bg-white/50 px-2 py-1 text-xs text-[#3a2718] outline-none dark:border-amber-500/20 dark:bg-black/40 dark:text-amber-50"
                  >
                    {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((val) => (
                      <option key={val} value={val}>
                        {val} / 10
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <textarea
                id="game-comment"
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  user
                    ? 'Напиши свою історію про цей похід...'
                    : 'Увійди до гільдії, щоб залишити запис...'
                }
                className="w-full rounded-xl border border-amber-900/20 bg-white/50 p-3 text-sm text-[#3a2718] placeholder:text-amber-900/40 focus:border-amber-600 focus:outline-none dark:border-amber-500/20 dark:bg-black/40 dark:text-amber-50 dark:placeholder:text-amber-100/30 dark:focus:border-amber-400"
              />

              {formError && <p className="text-xs text-red-600 dark:text-red-400">{formError}</p>}

              <div className="flex justify-end">
                <Button type="submit" disabled={addCommentMutation.isPending}>
                  {addCommentMutation.isPending ? 'Запис...' : 'Залишити запис'}
                </Button>
              </div>
            </form>

            {logsQuery.isPending ? (
              <Skeleton className="h-20 w-full rounded-2xl" />
            ) : visibleLogs.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-amber-900/20 p-4 text-sm text-amber-900/60 dark:border-amber-500/20 dark:text-amber-100/50">
                Жоден мандрівник ще не залишив тут своїх записів.
              </p>
            ) : (
              <div className="space-y-3">
                {visibleLogs.map((log) => {
                  const authorName = log.user?.name || `Мандрівник #${log.userId ?? '—'}`;
                  const avatarInitial = authorName.charAt(0).toUpperCase();

                  return (
                    <div
                      key={log.id}
                      className="flex flex-col gap-4 rounded-2xl border border-amber-900/20 bg-amber-900/5 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-amber-500/20 dark:bg-black/25"
                    >
                      <div className="flex flex-1 items-start gap-4">
                        <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-stone-900 text-2xl font-bold text-amber-600 shadow-inner dark:bg-[#18110b] dark:text-amber-500">
                          {avatarInitial}
                        </div>

                        <div className="flex flex-col justify-center">
                          <h3 className="text-base font-bold text-[#3a2718] dark:text-amber-50">
                            {authorName}
                          </h3>
                          <p className="mt-0.5 text-xs text-amber-900/60 dark:text-amber-100/50">
                            {log.platform || 'PC'}{' '}
                            {log.hoursPlayed ? `• ${log.hoursPlayed} год.` : ''}
                          </p>
                          <p className="mt-2 text-sm text-[#3a2718] dark:text-amber-100/80">
                            {log.notes}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 self-end sm:self-center">
                        {log.status && (
                          <span className="rounded-md border border-amber-600/30 px-2 py-1 text-xs font-bold uppercase tracking-wider text-amber-600 dark:border-amber-500/30 dark:text-amber-500">
                            {log.status}
                          </span>
                        )}
                        {typeof log.rating === 'number' && (
                          <span className="flex items-center gap-1 text-sm font-bold text-amber-600 dark:text-amber-400">
                            <Star className="h-4 w-4 fill-current" /> {log.rating}/10
                          </span>
                        )}
                        <Link
                          to={`/logs/create?gameId=${game.id}`}
                          className="text-sm font-semibold text-amber-700 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300"
                        >
                          + Собі
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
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
