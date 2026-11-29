import { useEffect, useMemo, useState, type FormEvent } from 'react';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Input from '@/components/common/Input';
import Loading from '@/components/common/Loading';
import { getGames } from '@/services/gameService';
import type { Game, GameStatus } from '@/types/api.types';
import { formatDate, formatRating, truncateText } from '@/utils/format';

const POSTER_GRADIENTS = [
  'from-indigo-600 via-purple-700 to-slate-900',
  'from-emerald-600 via-teal-700 to-slate-900',
  'from-amber-600 via-orange-700 to-slate-900',
  'from-sky-600 via-blue-700 to-slate-900',
  'from-rose-600 via-pink-700 to-slate-900',
  'from-violet-600 via-fuchsia-800 to-slate-900',
];

const STATUS_LABELS: Record<GameStatus, string> = {
  PLAYING: 'Граю зараз',
  COMPLETED: 'Пройдено',
  BACKLOG: 'У планах',
  DROPPED: 'Закинуто',
  WISHLIST: 'Бажане',
};

const STATUS_KEYS: GameStatus[] = ['PLAYING', 'COMPLETED', 'BACKLOG', 'WISHLIST'];

const formatHours = (hours: number) => `${hours} год.`;

const FALLBACK_GAMES: Game[] = [
  {
    id: 1,
    title: 'The Witcher 3: Wild Hunt',
    slug: 'the-witcher-3',
    description:
      'Сюжетна рольова гра у відкритому світі темного фентезі про відьмака Ґеральта з Рівії та пошуки Дитяти Призначення.',
    developer: 'CD Projekt Red',
    publisher: 'CD Projekt',
    releaseDate: '2015-05-19T00:00:00.000Z',
    coverUrl:
      'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/header.jpg',
    averageRating: 9.6,
    mainStoryHours: 52,
    completionistHours: 174,
    platforms: ['PC', 'PS5', 'Switch', 'Xbox'],
    genreId: 1,
    genre: { id: 1, name: 'Action RPG', slug: 'action-rpg' },
    reviews: [
      {
        id: 101,
        author: 'Geralt_UA',
        rating: 10,
        status: 'COMPLETED',
        text: 'Еталон сюжетних RPG. Навіть другорядні квести на кшталт Кривавого Барона написані краще за основні сюжети багатьох сучасних ігор.',
        createdAt: '2026-09-14T18:20:00.000Z',
      },
      {
        id: 102,
        author: 'Kira_Volyn',
        rating: 9.5,
        status: 'COMPLETED',
        text: 'Доповнення «Кров і вино» тягне на окрему гру. Боївка на високій складності змушує реально готувати еліксири та масла.',
        createdAt: '2026-10-02T12:10:00.000Z',
      },
    ],
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-01-10T10:00:00.000Z',
  },
  {
    id: 2,
    title: 'Outer Wilds',
    slug: 'outer-wilds',
    description:
      'Космічна пригода про дослідження крихітної зоряної системи, що застрягла у 22-хвилинній часовій петлі.',
    developer: 'Mobius Digital',
    publisher: 'Annapurna Interactive',
    releaseDate: '2019-05-28T00:00:00.000Z',
    coverUrl:
      'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/753640/header.jpg',
    averageRating: 9.4,
    mainStoryHours: 17,
    completionistHours: 27,
    platforms: ['PC', 'PS5', 'Switch', 'Xbox'],
    genreId: 2,
    genre: { id: 2, name: 'Adventure', slug: 'adventure' },
    reviews: [
      {
        id: 201,
        author: 'NomaiExplorer',
        rating: 10,
        status: 'COMPLETED',
        text: 'Гра, у якій єдина прокачка — це твої власні знання про світ. Фінал та доповнення Echoes of the Eye залишають мурашки.',
        createdAt: '2026-10-18T21:05:00.000Z',
      },
    ],
    createdAt: '2026-01-11T10:00:00.000Z',
    updatedAt: '2026-01-11T10:00:00.000Z',
  },
  {
    id: 3,
    title: 'S.T.A.L.K.E.R. 2: Heart of Chornobyl',
    slug: 'stalker-2',
    description:
      'Атмосферний шутер від першої особи з елементами виживання та нелінійним сюжетом у Чорнобильській зоні відчуження.',
    developer: 'GSC Game World',
    publisher: 'GSC Game World',
    releaseDate: '2024-11-20T00:00:00.000Z',
    coverUrl:
      'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1643320/header.jpg',
    averageRating: 8.9,
    mainStoryHours: 36,
    completionistHours: 95,
    platforms: ['PC', 'Xbox Series X|S'],
    genreId: 3,
    genre: { id: 3, name: 'FPS / Survival', slug: 'fps-survival' },
    reviews: [
      {
        id: 301,
        author: 'Strelok_Lutsk',
        rating: 9.0,
        status: 'PLAYING',
        text: 'Неймовірна атмосфера нічної Зони, звук викиду та українська озвучка створюють повне занурення.',
        createdAt: '2026-11-01T15:40:00.000Z',
      },
    ],
    createdAt: '2026-01-12T10:00:00.000Z',
    updatedAt: '2026-01-12T10:00:00.000Z',
  },
  {
    id: 4,
    title: 'Persona 3 Reload',
    slug: 'persona-3-reload',
    description:
      'Стильне переосмислення культової JRPG про таємну Темну Годину, вежу Тартар та силу Персон.',
    developer: 'P-Studio',
    publisher: 'SEGA',
    releaseDate: '2024-02-02T00:00:00.000Z',
    coverUrl:
      'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2161700/header.jpg',
    averageRating: 9.1,
    mainStoryHours: 65,
    completionistHours: 105,
    platforms: ['PC', 'PS5', 'Xbox'],
    genreId: 4,
    genre: { id: 4, name: 'JRPG', slug: 'jrpg' },
    reviews: [
      {
        id: 401,
        author: 'Makoto_SEES',
        rating: 9.2,
        status: 'PLAYING',
        text: 'Саундтрек та інтерфейс меню — чисте мистецтво. Баланс між шкільним життям, Social Links і зачисткою Тартару затягує на десятки годин.',
        createdAt: '2026-11-12T19:15:00.000Z',
      },
    ],
    createdAt: '2026-01-13T10:00:00.000Z',
    updatedAt: '2026-01-13T10:00:00.000Z',
  },
  {
    id: 5,
    title: 'BioShock Infinite',
    slug: 'bioshock-infinite',
    description:
      'Сюжетний екшн у летючому місті Колумбія з розривами простору-часу та несподіваним фіналом.',
    developer: 'Irrational Games',
    publisher: '2K Games',
    releaseDate: '2013-03-26T00:00:00.000Z',
    coverUrl: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/8870/header.jpg',
    averageRating: 9.0,
    mainStoryHours: 12,
    completionistHours: 24,
    platforms: ['PC', 'PS4', 'Switch', 'Xbox'],
    genreId: 3,
    genre: { id: 3, name: 'FPS / Survival', slug: 'fps-survival' },
    reviews: [
      {
        id: 501,
        author: 'BookerDeWitt',
        rating: 9.0,
        status: 'COMPLETED',
        text: 'Арт-дирекшн Колумбії та хімія між Букером і Елізабет досі тримають планку на рівні топ-блокбастерів.',
        createdAt: '2026-08-22T14:00:00.000Z',
      },
    ],
    createdAt: '2026-01-14T10:00:00.000Z',
    updatedAt: '2026-01-14T10:00:00.000Z',
  },
  {
    id: 6,
    title: 'Blood of Dawn',
    slug: 'blood-of-dawn',
    description:
      'СОНЦЕ ЗГАСЛО. ПАНУЄ ТЕМРЯВА.\nЛаскаво просимо до Драурена — королівства, де сонце більше не сходить. З моменту приходу дракона Нірракса світ поринув у вічні сутінки, вкритий попелом і тінями. Міста руйнуються, ліси прокляті, а надія стала лише згасаючим спогадом.\nТи — Обраний, воїн, якого Боги направили повернути світло. Але у світі, повному зламаних героїв і стародавньої брехні, перемога не гарантована.\n\nДОСЛІДЖУЙ ЗРУЙНОВАНИЙ СВІТ\nВід безпечної Таверни, де колишній шукач пригод Гаррік наливає ель і ділиться чутками, до випаленої землі Пустища — кожна локація розповідає історію втрати:\n• Місто: Приєднуйся до Гільдії під керівництвом Малкора Вейна — загартованого командира, який відчайдушно намагається стримати хаос.\n• Темний Ліс: Кинь виклик туману, де блукає нежить, а орки охороняють прадавні таємниці.\n• Пустище: Стань свідком трагедії Поневолених Гномів, змушених видобувати темну руду для дракона на руїнах свого колишнього дому.\n\nБИТВА ЗА СПОКУТУ\nТи не перший, хто намагається це зробити. Світ усіяний привидами тих, хто зазнав поразки:\n• Зустрінься з Драксаром, вартовим-нежиттю, який зрадив власну армію.\n• Перейми знання у Минулого Обраного — героя, зламаного поразкою, що чекає у темниці, аби передати тобі свою останню техніку.\n• Шукай мудрості у чаклуна Фаерона Ноктуса, який спостерігає за містичними течіями Драурена.\n\nЧи зможеш ти повернути світанок у Драурен? Чи тебе поглине тінь?',
    developer: 'FairInteractive',
    publisher: 'FairInteractive',
    releaseDate: '2026-01-20T00:00:00.000Z',
    coverUrl: '/blood-of-dawn.jpg',
    averageRating: 10.0,
    mainStoryHours: 28,
    completionistHours: 55,
    platforms: ['PC (Unreal Engine 5)'],
    genreId: 1,
    genre: { id: 1, name: 'Action RPG', slug: 'action-rpg' },
    reviews: [
      {
        id: 601,
        author: 'elnestt',
        rating: 10,
        status: 'COMPLETED',
        text: 'Жорстка бойова система з точними таймінгами ухилень, похмура атмосфера руїн та фінальна битва з драконом Нірраксом на межі можливостей.',
        createdAt: '2026-11-18T22:30:00.000Z',
      },
      {
        id: 602,
        author: 'DarkSoulsFan',
        rating: 10,
        status: 'COMPLETED',
        text: 'Чудове відчуття ваги зброї та візуал на UE5. Кожен бос змушує вивчати мувсет із нуля.',
        createdAt: '2026-11-24T17:45:00.000Z',
      },
    ],
    createdAt: '2026-01-20T10:00:00.000Z',
    updatedAt: '2026-01-20T10:00:00.000Z',
  },
];

export default function HomePage() {
  const [games, setGames] = useState<Game[]>([]);
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('ALL');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  useEffect(() => {
    if (!selectedGame) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedGame(null);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedGame]);
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});
  const [userStatuses, setUserStatuses] = useState<Record<number, GameStatus>>({
    1: 'COMPLETED',
    2: 'COMPLETED',
    4: 'PLAYING',
    6: 'COMPLETED',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);

  const loadGames = async (query = '') => {
    setIsLoading(true);
    try {
      const response = await getGames({ limit: 9, search: query || undefined });
      setGames(response.data);
      setIsFallback(false);
    } catch {
      const filtered = FALLBACK_GAMES.filter((g) =>
        g.title.toLowerCase().includes(query.toLowerCase())
      );
      setGames(filtered);
      setIsFallback(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    getGames({ limit: 9 })
      .then((response) => {
        if (!isMounted) return;
        setGames(response.data);
        setIsFallback(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setGames(FALLBACK_GAMES);
        setIsFallback(true);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const genres = useMemo(() => {
    const unique = new Set<string>();
    games.forEach((g) => {
      if (g.genre?.name) unique.add(g.genre.name);
    });
    return ['ALL', ...Array.from(unique)];
  }, [games]);

  const visibleGames = useMemo(() => {
    if (selectedGenre === 'ALL') return games;
    return games.filter((g) => g.genre?.name === selectedGenre);
  }, [games, selectedGenre]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    void loadGames(search);
  };

  return (
    <section className="space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0d111d] p-6 text-white shadow-2xl sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary-600/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl"
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="primary"
                className="border-primary-400/30 bg-primary-500/20 text-primary-200"
              >
                ✨ Game Tracker v1.0
              </Badge>
              <Badge
                variant={isFallback ? 'warning' : 'success'}
                className="border-white/10 bg-white/10 text-slate-200"
              >
                {isFallback ? '⚡ Локальний демо-каталог' : '🟢 Підключено до Render API'}
              </Badge>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Твоя особиста{' '}
              <span className="bg-gradient-to-r from-indigo-300 via-primary-400 to-emerald-300 bg-clip-text text-transparent">
                ігрова бібліотека
              </span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Відстежуй пройдені релізи, плануй беклог, виставляй оцінки та синхронізуй прогрес із
              серверною платформою Game Tracker.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:w-auto">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
              <p className="text-xs text-slate-400">Ігор у вибірці</p>
              <p className="mt-1 text-2xl font-extrabold text-white">{games.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
              <p className="text-xs text-slate-400">Жанрів</p>
              <p className="mt-1 text-2xl font-extrabold text-primary-400">
                {Math.max(0, genres.length - 1)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
              <p className="text-xs text-slate-400">Середній бал</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-400">
                {games.length
                  ? (
                      games.reduce((acc, g) => acc + (g.averageRating || 0), 0) / games.length
                    ).toFixed(1)
                  : '0.0'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Панель пошуку та фільтрів */}
      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-xs backdrop-blur sm:p-5 dark:border-white/10 dark:bg-[#111522]/80">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-grow">
            <Input
              label="Пошук у базі ігор"
              placeholder="Наприклад: Witcher, Outer Wilds, Blood of Dawn..."
              icon={<span>🔍</span>}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" isLoading={isLoading}>
              Шукати
            </Button>
            {(search || selectedGenre !== 'ALL') && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearch('');
                  setSelectedGenre('ALL');
                  void loadGames();
                }}
              >
                Скинути
              </Button>
            )}
          </div>
        </form>

        {/* Фільтр за жанрами */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="mr-1 text-xs font-semibold text-slate-400">Жанри:</span>
          {genres.map((genre) => {
            const active = selectedGenre === genre;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => setSelectedGenre(genre)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-primary-600 text-white shadow-sm shadow-primary-600/30'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
                }`}
              >
                {genre === 'ALL' ? 'Усі ігри' : genre}
              </button>
            );
          })}
        </div>
      </div>

      {/* Сітка ігор */}
      {isLoading ? (
        <Loading text="Завантаження каталогу ігор..." />
      ) : visibleGames.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-white/15">
          <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
            За обраними фільтрами ігор не знайдено
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Спробуйте змінити пошуковий запит або скинути фільтр жанру.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleGames.map((game, index) => {
            const gradient = POSTER_GRADIENTS[index % POSTER_GRADIENTS.length];
            const showImage = Boolean(game.coverUrl) && !brokenImages[game.id];

            return (
              <Card
                key={game.id}
                title={game.title}
                subtitle={game.developer ?? 'Незалежна студія'}
                media={
                  <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                    {showImage ? (
                      <img
                        src={game.coverUrl ?? ''}
                        alt={game.title}
                        loading="lazy"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [game.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${gradient} p-4 text-white`}
                      >
                        <span />
                        <p className="line-clamp-1 text-xs font-bold uppercase tracking-widest text-white/60">
                          {game.slug}
                        </p>
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                    <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                      {game.genre ? (
                        <span className="rounded-full border border-white/20 bg-black/50 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                          {game.genre.name}
                        </span>
                      ) : (
                        <span />
                      )}
                      <span className="rounded-full border border-emerald-400/40 bg-black/65 px-2.5 py-0.5 text-xs font-bold text-emerald-300 backdrop-blur-md">
                        ★ {formatRating(game.averageRating)}
                      </span>
                    </div>

                    {game.mainStoryHours && (
                      <span className="absolute bottom-2.5 left-3 rounded-md bg-black/60 px-2 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur-md">
                        ⏱ ~{formatHours(game.mainStoryHours)}
                      </span>
                    )}
                  </div>
                }
                footer={
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(game.releaseDate)}
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedGame(game)}>
                      Детальніше →
                    </Button>
                  </div>
                }
              >
                <p className="leading-relaxed">
                  {truncateText(game.description ?? 'Опис гри поки відсутній.', 115)}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {/* Розширене модальне вікно огляду гри з картинкою, годинами та рецензіями */}
      {selectedGame && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-game-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedGame(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-white/15 dark:bg-[#111522]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-h-[90vh] overflow-y-auto overscroll-contain">
              {/* Обкладинка гри у модалці */}
              <div className="relative h-52 w-full overflow-hidden bg-slate-900 sm:h-60">
                {selectedGame.coverUrl && !brokenImages[selectedGame.id] ? (
                  <img
                    src={selectedGame.coverUrl}
                    alt={selectedGame.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-primary-600 via-indigo-800 to-slate-950" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#111522] via-black/40 to-transparent" />

                <button
                  type="button"
                  aria-label="Закрити вікно"
                  onClick={() => setSelectedGame(null)}
                  className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/60 text-sm font-bold text-white backdrop-blur-md transition hover:bg-black/80"
                >
                  ✕
                </button>

                <div className="absolute inset-x-6 bottom-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      {selectedGame.genre && (
                        <Badge
                          variant="primary"
                          className="border-primary-400/40 bg-primary-500/25 text-white"
                        >
                          {selectedGame.genre.name}
                        </Badge>
                      )}
                      {selectedGame.platforms?.map((platform) => (
                        <span
                          key={platform}
                          className="rounded-md border border-white/15 bg-black/50 px-2 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur"
                        >
                          {platform}
                        </span>
                      ))}
                    </div>
                    <h2
                      id="modal-game-title"
                      className="text-2xl font-extrabold text-white sm:text-3xl"
                    >
                      {selectedGame.title}
                    </h2>
                  </div>

                  <span className="rounded-2xl border border-emerald-400/40 bg-black/70 px-3.5 py-1.5 text-sm font-extrabold text-emerald-300 backdrop-blur-md">
                    ★ {formatRating(selectedGame.averageRating)}
                  </span>
                </div>
              </div>

              {/* Контент модалки */}
              <div className="space-y-6 p-6">
                {/* Мета-інформація та час проходження */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      ⏱ Основний сюжет
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                      {selectedGame.mainStoryHours ? formatHours(selectedGame.mainStoryHours) : '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      🏆 На 100% (Платина)
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-primary-600 dark:text-primary-400">
                      {selectedGame.completionistHours
                        ? formatHours(selectedGame.completionistHours)
                        : '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      🏢 Студія / Видавець
                    </p>
                    <p className="mt-1 truncate text-sm font-bold text-slate-900 dark:text-white">
                      {selectedGame.developer ?? 'Невідомо'}
                    </p>
                  </div>
                </div>

                {/* Опис гри */}
                <div>
                  <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Про гру
                  </h3>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {selectedGame.description ?? 'Детальний опис гри буде додано найближчим часом.'}
                  </p>
                </div>

                {/* Статус у власному беклозі */}
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Статус у твоєму щоденнику
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {STATUS_KEYS.map((status) => {
                      const isSelected = userStatuses[selectedGame.id] === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() =>
                            setUserStatuses((prev) => ({
                              ...prev,
                              [selectedGame.id]: status,
                            }))
                          }
                          className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                            isSelected
                              ? 'border-primary-500 bg-primary-600 text-white shadow-sm shadow-primary-600/30'
                              : 'border-slate-200 bg-slate-100/70 text-slate-700 hover:border-primary-400/50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                          }`}
                        >
                          {STATUS_LABELS[status]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Рецензії гравців */}
                <div className="space-y-3 border-t border-slate-200/80 pt-5 dark:border-white/10">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Рецензії спільноти ({selectedGame.reviews?.length ?? 0})
                    </h3>
                    <span className="text-xs text-slate-400">
                      Реліз: {formatDate(selectedGame.releaseDate)}
                    </span>
                  </div>

                  {selectedGame.reviews && selectedGame.reviews.length > 0 ? (
                    <div className="space-y-3">
                      {selectedGame.reviews.map((review) => (
                        <div
                          key={review.id}
                          className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-600/20 text-xs font-bold text-primary-600 dark:text-primary-300">
                                {review.author.slice(0, 2).toUpperCase()}
                              </span>
                              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                {review.author}
                              </span>
                              <Badge variant="primary">
                                {STATUS_LABELS[review.status] ?? review.status}
                              </Badge>
                            </div>
                            <Badge variant="success">★ {review.rating.toFixed(1)} / 10</Badge>
                          </div>
                          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            {review.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl border border-dashed border-slate-200 py-4 text-center text-xs text-slate-500 dark:border-white/10">
                      Для цієї гри ще немає рецензій.
                    </p>
                  )}
                </div>

                <div className="flex justify-end pt-1">
                  <Button variant="secondary" size="sm" onClick={() => setSelectedGame(null)}>
                    Закрити вікно
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
