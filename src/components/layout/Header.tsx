import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  Compass,
  FolderKanban,
  Gamepad2,
  Info,
  LayoutDashboard,
  Menu,
  Moon,
  Search,
  Settings,
  Shield,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/hooks/useTheme';
import { useDebounce } from '@/hooks/useDebounce';
import { gamesService } from '@/services/games.service';
import apiClient from '@/services/api';
import BrandLogo from '@/components/common/BrandLogo';
import NotificationBell from '@/components/NotificationBell';
import OnlineStatusBadge from '@/components/common/OnlineStatusBadge';

interface GuildPlayer {
  id: number | string;
  name: string;
  email?: string;
  role?: string;
  bio?: string;
}

const FALLBACK_PLAYERS: GuildPlayer[] = [
  { id: 1, name: 'Скопін Денис', role: 'ADMIN', bio: 'Інді-розробник на Unreal Engine 5, поціновувач темного фентезі та RPG.' },
  { id: 2, name: 'Уляна Кульгавюк', role: 'USER', bio: 'Дослідниця ігрових світів та кооперативних пригод.' },
  { id: 3, name: 'Артур Коваль', role: 'USER', bio: 'Шукач складних босів у souls-like та action RPG.' },
];

export default function Header() {
  const user = useAuthStore((state) => state.user);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [dropdownCoords, setDropdownCoords] = useState({ top: 72, left: 160 });

  const inputWrapRef = useRef<HTMLDivElement>(null);
  const debouncedSearch = useDebounce(quickSearch.trim(), 250);

  const updateDropdownPosition = () => {
    const rect = inputWrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    setDropdownCoords({
      top: Math.round(rect.bottom + 10),
      left: Math.max(16, Math.round(rect.left)),
    });
  };

  useEffect(() => {
    if (!searchOpen) return;
    updateDropdownPosition();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    const onResize = () => updateDropdownPosition();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [searchOpen, debouncedSearch]);

  const searchGamesQuery = useQuery({
    queryKey: ['header-live-search-games', debouncedSearch],
    queryFn: () => gamesService.getAll({ search: debouncedSearch, limit: 5 }),
    enabled: debouncedSearch.length >= 2,
    staleTime: 30_000,
  });

  const searchUsersQuery = useQuery({
    queryKey: ['header-live-search-users', debouncedSearch],
    queryFn: async (): Promise<GuildPlayer[]> => {
      try {
        const res = await apiClient.get('/users');
        const list = Array.isArray(res.data) ? res.data : res.data?.data ?? [];
        return list;
      } catch {
        return FALLBACK_PLAYERS;
      }
    },
    enabled: debouncedSearch.length >= 2,
    staleTime: 30_000,
  });

  const foundGames = searchGamesQuery.data?.data ?? [];
  const qLower = debouncedSearch.toLowerCase();
  const foundPlayers = (searchUsersQuery.data ?? [])
    .filter(
      (p) =>
        p.name?.toLowerCase().includes(qLower) ||
        p.email?.toLowerCase().includes(qLower) ||
        p.bio?.toLowerCase().includes(qLower)
    )
    .slice(0, 4);

  const showResults = searchOpen && debouncedSearch.length >= 2;
  const isLoading = searchGamesQuery.isFetching || searchUsersQuery.isFetching;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
      isActive
        ? 'bg-amber-600 text-amber-50 shadow-xs'
        : 'text-amber-950/80 hover:bg-amber-900/10 dark:text-amber-100/80 dark:hover:bg-amber-500/10'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-amber-900/20 bg-[#f6ecd7]/95 backdrop-blur-md dark:border-amber-500/20 dark:bg-[#160f0a]/95">
      <div className="mx-auto flex w-full max-w-[1680px] items-center justify-between gap-6 px-5 py-3.5 sm:px-8">
        <div className="flex shrink-0 items-center gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo />
          </Link>

          <div ref={inputWrapRef} className="relative hidden md:block">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-amber-900/50 dark:text-amber-300/50" />
            <input
              type="text"
              value={quickSearch}
              onFocus={() => {
                updateDropdownPosition();
                setSearchOpen(true);
              }}
              onChange={(e) => {
                setQuickSearch(e.target.value);
                updateDropdownPosition();
                setSearchOpen(true);
              }}
              placeholder="Сувої або герої..."
              className="h-9 w-48 rounded-xl border border-amber-900/25 bg-[#fdf8ee] pr-7 pl-8 text-xs text-[#2b1d12] outline-none transition focus:border-amber-600 lg:w-60 dark:border-amber-500/25 dark:bg-[#1f150e] dark:text-amber-50"
            />
            {quickSearch && (
              <button
                type="button"
                onClick={() => {
                  setQuickSearch('');
                  setSearchOpen(false);
                }}
                aria-label="Очистити пошук"
                className="absolute top-2.5 right-2 cursor-pointer text-amber-900/50 hover:text-amber-700 dark:text-amber-300/50"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <nav className="hidden items-center gap-1.5 xl:flex">
          <NavLink to="/" end className={navLinkClass}>
            <Compass className="h-3.5 w-3.5 shrink-0" />
            <span>Дошка квестів</span>
          </NavLink>

          {user?.role === 'ADMIN' && (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
                <span>Ратуша</span>
              </NavLink>
              <NavLink to="/games" className={navLinkClass}>
                <FolderKanban className="h-3.5 w-3.5 shrink-0" />
                <span>Реєстр сувоїв</span>
              </NavLink>
            </>
          )}

          {user && (
            <NavLink to="/logs" className={navLinkClass}>
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>Журнал</span>
            </NavLink>
          )}

          <NavLink to="/players" className={navLinkClass}>
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span>Гільдія</span>
          </NavLink>

          {user && (
            <>
              <NavLink to="/profile" className={navLinkClass}>
                <Shield className="h-3.5 w-3.5 shrink-0" />
                <span>Герой</span>
              </NavLink>
              <NavLink to="/settings" className={navLinkClass}>
                <Settings className="h-3.5 w-3.5 shrink-0" />
                <span>Налаштування</span>
              </NavLink>
            </>
          )}

          <NavLink to="/about" className={navLinkClass}>
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>Літопис</span>
          </NavLink>
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Перемкнути тему"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-amber-900/25 bg-[#fbf5e7] text-amber-900 transition hover:border-amber-600 dark:border-amber-500/25 dark:bg-[#221810] dark:text-amber-300"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user && <NotificationBell />}

          {user ? (
            <Link
              to="/profile"
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-amber-900/25 bg-[#fbf5e7] px-3.5 py-1.5 text-xs font-bold text-[#2b1d12] transition hover:border-amber-600 dark:border-amber-500/25 dark:bg-[#221810] dark:text-amber-100"
            >
              <User className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <span className="max-w-36 truncate">{user.name}</span>
              <OnlineStatusBadge userId={user.id} showLabel={false} />
            </Link>
          ) : (
            <Link
              to="/login"
              className="whitespace-nowrap rounded-xl bg-amber-700 px-3.5 py-2 text-xs font-bold text-amber-50 transition hover:bg-amber-600"
            >
              Увійти
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Меню"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-amber-900/25 bg-[#fbf5e7] text-amber-900 xl:hidden dark:border-amber-500/25 dark:bg-[#221810] dark:text-amber-300"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {showResults &&
        createPortal(
          <div className="fixed inset-0 z-50" onClick={() => setSearchOpen(false)}>
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'fixed',
                top: `${dropdownCoords.top}px`,
                left: `${dropdownCoords.left}px`,
                width: '360px',
                maxWidth: 'calc(100vw - 32px)',
              }}
              className="parchment-card max-h-96 overflow-y-auto rounded-2xl border-2 border-amber-600/40 shadow-2xl"
            >
              {isLoading ? (
                <div className="p-4 text-center text-xs text-amber-900/70 dark:text-amber-200/70">
                  Шукаємо в архіві гільдії...
                </div>
              ) : foundGames.length === 0 && foundPlayers.length === 0 ? (
                <div className="p-4 text-center text-xs text-amber-900/70 dark:text-amber-200/70">
                  Нічого не знайдено за запитом «{debouncedSearch}»
                </div>
              ) : (
                <div className="divide-y divide-amber-900/15 dark:divide-amber-500/15">
                  {foundPlayers.length > 0 && (
                    <div>
                      <div className="bg-amber-900/10 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-amber-900/80 dark:bg-black/30 dark:text-amber-300/80">
                        Герої гільдії
                      </div>
                      <ul className="divide-y divide-amber-900/10 dark:divide-amber-500/10">
                        {foundPlayers.map((player) => (
                          <li key={`u-${player.id}`}>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                setQuickSearch('');
                                navigate(`/players?q=${encodeURIComponent(player.name)}`);
                              }}
                              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-amber-900/10 dark:hover:bg-amber-500/10"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-amber-500/40 bg-amber-700/20 text-xs font-bold text-amber-800 dark:text-amber-300">
                                  {player.name.slice(0, 2).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-[#2b1d12] dark:text-amber-100">
                                    {player.name}
                                  </p>
                                  <p className="truncate text-[11px] text-amber-900/65 dark:text-amber-300/65">
                                    {player.role === 'ADMIN' ? 'Магістр гільдії' : 'Шукач пригод'}
                                  </p>
                                </div>
                              </div>
                              <OnlineStatusBadge userId={Number(player.id)} showLabel={false} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {foundGames.length > 0 && (
                    <div>
                      <div className="bg-amber-900/10 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-amber-900/80 dark:bg-black/30 dark:text-amber-300/80">
                        Знайдені сувої
                      </div>
                      <ul className="divide-y divide-amber-900/10 dark:divide-amber-500/10">
                        {foundGames.map((game) => (
                          <li key={`g-${game.id}`}>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                setQuickSearch('');
                                navigate(`/game/${game.id}`);
                              }}
                              className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left transition hover:bg-amber-900/10 dark:hover:bg-amber-500/10"
                            >
                              <img
                                src={game.coverUrl}
                                alt={game.title}
                                className="h-9 w-12 shrink-0 rounded-lg object-cover"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-bold text-[#2b1d12] dark:text-amber-100">
                                  {game.title}
                                </p>
                                <p className="flex items-center gap-1 truncate text-[11px] text-amber-900/65 dark:text-amber-300/65">
                                  <Gamepad2 className="h-3 w-3 shrink-0" />
                                  <span>{game.developer}</span>
                                </p>
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {mobileOpen && (
        <div className="space-y-2 border-t border-amber-900/15 bg-[#f6ecd7] px-4 py-3 xl:hidden dark:border-amber-500/15 dark:bg-[#160f0a]">
          <div className="flex flex-wrap gap-1.5">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Дошка квестів
            </NavLink>
            {user?.role === 'ADMIN' && (
              <>
                <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  Ратуша
                </NavLink>
                <NavLink to="/games" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  Реєстр сувоїв
                </NavLink>
              </>
            )}
            {user && (
              <NavLink to="/logs" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                Журнал
              </NavLink>
            )}
            <NavLink to="/players" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Гільдія
            </NavLink>
            {user && (
              <>
                <NavLink to="/profile" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  Герой
                </NavLink>
                <NavLink to="/settings" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                  Налаштування
                </NavLink>
              </>
            )}
            <NavLink to="/about" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Літопис
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}