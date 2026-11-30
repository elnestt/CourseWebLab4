import { useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Clock, Heart, Search, Shield, Trophy } from 'lucide-react';
import { usersService } from '@/services/users.service';
import { useDebounce } from '@/hooks/useDebounce';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Badge from '@/components/common/Badge';
import Input from '@/components/common/Input';
import Skeleton from '@/components/common/Skeleton';

export default function PlayersPage() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);

  const playersQuery = useQuery({
    queryKey: ['players-directory', debouncedSearch],
    queryFn: () => usersService.getAll(debouncedSearch),
  });

  const players = playersQuery.data ?? [];

  return (
    <div className="mx-auto max-w-5xl">
      <Breadcrumbs items={[{ label: 'Дошка квестів', to: '/' }, { label: 'Гільдія шукачів пригод' }]} />

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-medieval text-3xl font-bold sm:text-4xl">Гільдія шукачів пригод</h1>
          <p className="mt-1 text-xs text-amber-900/75 dark:text-amber-200/75">
            Переглядайте літописи побратимів по гільдії, їхні улюблені сувої та пройдені походи
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-amber-900/50 dark:text-amber-300/50" />
          <Input
            placeholder="Пошук героя за іменем..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {playersQuery.isPending ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : players.length === 0 ? (
        <div className="parchment-card rounded-2xl p-12 text-center text-sm text-amber-900/70 dark:text-amber-200/70">
          Шукачів пригод із таким іменем у гільдії не знайдено.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {players.map((player) => {
            const initials = player.name
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <Link
                key={player.id}
                to={`/users/${player.id}`}
                className="parchment-card group flex flex-col justify-between rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-gradient-to-br from-amber-700 to-stone-900 text-sm font-extrabold text-amber-100">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-medieval truncate text-xl font-bold group-hover:text-amber-700 dark:group-hover:text-amber-400">
                        {player.name}
                      </h2>
                      <Badge variant={player.role === 'ADMIN' ? 'danger' : 'primary'} className="mt-1">
                        <Shield className="h-2.5 w-2.5" />
                        <span>{player.role === 'ADMIN' ? 'Магістр гільдії' : 'Шукач пригод'}</span>
                      </Badge>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#3a2718] dark:text-amber-100/80">
                    {player.bio || 'Герой ще не вписав свою легенду до реєстру.'}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-amber-900/15 pt-3.5 text-center text-xs dark:border-amber-500/15">
                  <div>
                    <p className="flex items-center justify-center gap-1 font-bold text-red-700 dark:text-red-400">
                      <Heart className="h-3.5 w-3.5" />
                      <span>{player.stats.favoritesCount}</span>
                    </p>
                    <p className="text-[10px] text-amber-900/65 dark:text-amber-200/65">Печатки</p>
                  </div>
                  <div>
                    <p className="flex items-center justify-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                      <Trophy className="h-3.5 w-3.5" />
                      <span>{player.stats.completedCount}</span>
                    </p>
                    <p className="text-[10px] text-amber-900/65 dark:text-amber-200/65">Завершено</p>
                  </div>
                  <div>
                    <p className="flex items-center justify-center gap-1 font-bold text-amber-800 dark:text-amber-300">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{player.stats.totalHours}г</span>
                    </p>
                    <p className="text-[10px] text-amber-900/65 dark:text-amber-200/65">У походах</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}