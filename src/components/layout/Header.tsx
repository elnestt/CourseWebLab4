import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  Compass,
  Feather,
  Info,
  LayoutDashboard,
  Menu,
  Moon,
  ScrollText,
  Search,
  Settings,
  Shield,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/stores/authStore';
import { useDebounce } from '@/hooks/useDebounce';
import { gamesService } from '@/services/games.service';
import { usersService } from '@/services/users.service';
import BrandLogo from '@/components/common/BrandLogo';
import Button from '@/components/common/Button';

const PUBLIC_AND_USER_LINKS = [
  { to: '/', label: 'Дошка квестів', icon: ScrollText, end: true },
  { to: '/logs', label: 'Журнал', icon: Feather, end: false },
  { to: '/players', label: 'Гільдія', icon: Users, end: false },
  { to: '/profile', label: 'Герой', icon: Shield, end: false },
  { to: '/settings', label: 'Налаштування', icon: Settings, end: false },
  { to: '/about', label: 'Літопис', icon: Info, end: false },
];

const ADMIN_LINKS = [
  { to: '/dashboard', label: 'Ратуша', icon: LayoutDashboard, end: false },
  { to: '/games', label: 'Реєстр сувоїв', icon: Compass, end: false },
];

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const user = useAuthStore((state) => state.user);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(globalSearch.trim(), 250);
  const navigate = useNavigate();

  const navLinks =
    user?.role === 'ADMIN'
      ? [PUBLIC_AND_USER_LINKS[0], ...ADMIN_LINKS, ...PUBLIC_AND_USER_LINKS.slice(1)]
      : PUBLIC_AND_USER_LINKS;

  const searchGamesQuery = useQuery({
    queryKey: ['header-search-games', debouncedQuery],
    queryFn: () => gamesService.getAll({ page: 1, limit: 6, search: debouncedQuery }),
    enabled: debouncedQuery.length >= 1,
  });

  const searchUsersQuery = useQuery({
    queryKey: ['header-search-users', debouncedQuery],
    queryFn: () => usersService.getAll(debouncedQuery),
    enabled: debouncedQuery.length >= 1,
  });

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const foundGames = searchGamesQuery.data?.data ?? [];
  const foundUsers = (searchUsersQuery.data ?? []).slice(0, 4);
  const showDropdown = searchFocused && debouncedQuery.length >= 1;

  return (
    <header className="sticky top-0 z-40 border-b-2 border-amber-900/25 bg-[#efe2c6]/95 backdrop-blur-md dark:border-amber-500/20 dark:bg-[#17100a]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center">
          <span className="sm:hidden">
            <BrandLogo showText={false} />
          </span>
          <span className="hidden sm:inline-flex">
            <BrandLogo showText />
          </span>
        </Link>

        {/* Пошук сувоїв-квестів та шукачів пригод */}
        <div ref={searchBoxRef} className="relative flex-1 max-w-xs sm:max-w-sm xl:max-w-md">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-amber-800/60 dark:text-amber-300/50" />
          <input
            type="text"
            aria-label="Пошук квесту або шукача пригод"
            placeholder="Шукати квест або героя гільдії..."
            value={globalSearch}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setGlobalSearch(e.target.value);
              setSearchFocused(true);
            }}
            className="h-9 w-full rounded-xl border border-amber-900/25 bg-[#fbf5e7] pr-8 pl-9 text-xs font-medium text-[#2b1d12] placeholder:text-amber-900/45 outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 dark:border-amber-500/25 dark:bg-[#221810] dark:text-amber-50 dark:placeholder:text-amber-200/40"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => setGlobalSearch('')}
              aria-label="Очистити пошук"
              className="absolute top-2 right-2.5 cursor-pointer text-amber-800/60 hover:text-amber-950 dark:text-amber-300/60 dark:hover:text-amber-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {showDropdown && (
            <div className="parchment-card absolute top-11 right-0 left-0 z-50 overflow-hidden rounded-2xl shadow-2xl">
              {searchGamesQuery.isPending && searchUsersQuery.isPending ? (
                <p className="p-4 text-center text-xs text-amber-900/70 dark:text-amber-200/70">
                  Архіваріус шукає сувої...
                </p>
              ) : foundGames.length === 0 && foundUsers.length === 0 ? (
                <p className="p-4 text-center text-xs text-amber-900/70 dark:text-amber-200/70">
                  У архівах порожньо за запитом «{debouncedQuery}»
                </p>
              ) : (
                <div className="max-h-96 divide-y divide-amber-900/15 overflow-y-auto dark:divide-amber-500/15">
                  {foundGames.length > 0 && (
                    <div className="p-2">
                      <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-900/60 dark:text-amber-300/60">
                        Сувої завдань ({searchGamesQuery.data?.pagination.total ?? foundGames.length})
                      </p>
                      {foundGames.map((game) => (
                        <button
                          key={game.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            setGlobalSearch('');
                            navigate(`/game/${game.id}`);
                          }}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-amber-900/10 dark:hover:bg-amber-500/10"
                        >
                          <img
                            src={game.coverUrl}
                            alt={game.title}
                            className="h-9 w-13 shrink-0 rounded-lg border border-amber-900/25 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-[#2b1d12] dark:text-amber-50">
                              {game.title}
                            </p>
                            <p className="truncate text-[11px] text-amber-900/70 dark:text-amber-200/65">
                              {game.genre?.name} • {game.developer}
                            </p>
                          </div>
                          <span className="wax-seal rounded-full px-2 py-0.5 text-[10px] font-bold text-amber-100">
                            {(game.rating ?? 0).toFixed(1)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {foundUsers.length > 0 && (
                    <div className="p-2">
                      <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-900/60 dark:text-amber-300/60">
                        Члени гільдії ({foundUsers.length})
                      </p>
                      {foundUsers.map((player) => (
                        <button
                          key={player.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            setGlobalSearch('');
                            navigate(`/users/${player.id}`);
                          }}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-amber-900/10 dark:hover:bg-amber-500/10"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-800/20 text-xs font-extrabold text-amber-800 dark:text-amber-300">
                            {player.name.slice(0, 2).toUpperCase()}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-[#2b1d12] dark:text-amber-50">
                              {player.name}
                            </p>
                            <p className="truncate text-[11px] text-amber-900/70 dark:text-amber-200/65">
                              {player.bio || `Виконано квестів: ${player.stats.completedCount}`}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <nav aria-label="Головна навігація" className="hidden items-center gap-1 xl:flex">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'border border-amber-400/40 bg-gradient-to-b from-amber-600 to-amber-800 text-amber-50 shadow-sm'
                      : 'text-amber-950/80 hover:bg-amber-900/10 dark:text-amber-100/80 dark:hover:bg-amber-500/10'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Перемкнути освітлення: смолоскип або денний пергамент"
            title={theme === 'dark' ? 'Увімкнути денний пергамент' : 'Увімкнути нічний дуб'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-amber-900/25 bg-[#fbf5e7] text-amber-900 transition hover:border-amber-600 dark:border-amber-500/25 dark:bg-[#221810] dark:text-amber-300"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user ? (
            <Link
              to="/profile"
              className="hidden items-center gap-1.5 rounded-xl border border-amber-900/25 bg-[#fbf5e7] px-3 py-1.5 text-xs font-semibold text-amber-950 transition hover:border-amber-600 sm:inline-flex dark:border-amber-500/25 dark:bg-[#221810] dark:text-amber-100"
            >
              <User className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span className="max-w-32 truncate">{user.name}</span>
            </Link>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login">
                <Button size="sm" variant="ghost">
                  Увійти
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Вступ до гільдії</Button>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Меню навігації"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-amber-900/25 bg-[#fbf5e7] text-amber-900 xl:hidden dark:border-amber-500/25 dark:bg-[#221810] dark:text-amber-200"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-amber-900/20 bg-[#f4e8cf] px-4 py-4 xl:hidden dark:border-amber-500/20 dark:bg-[#1a120b]">
          <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-amber-700 text-amber-50'
                        : 'bg-amber-900/10 text-amber-950 dark:bg-amber-500/10 dark:text-amber-100'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {!user && (
            <div className="mt-4 flex w-full gap-2 border-t border-amber-900/20 pt-3 sm:hidden dark:border-amber-500/20">
              <Link to="/login" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                <Button size="sm" variant="secondary" className="w-full">
                  Увійти
                </Button>
              </Link>
              <Link to="/register" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                <Button size="sm" className="w-full">
                  Вступ до гільдії
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}