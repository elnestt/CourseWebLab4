import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BookOpen, Clock, Gamepad2, Library, Plus, Trophy } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { gamesService } from '@/services/games.service';
import { logsService } from '@/services/logs.service';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Button from '@/components/common/Button';
import Skeleton from '@/components/common/Skeleton';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  const gamesQuery = useQuery({
    queryKey: ['games', 'dashboard-summary'],
    queryFn: () => gamesService.getAll({ page: 1, limit: 100 }),
  });

  const logsQuery = useQuery({
    queryKey: ['logs', 'dashboard-summary'],
    queryFn: () => logsService.getAll({ page: 1, limit: 100 }),
  });

  const totalGames = gamesQuery.data?.pagination.total ?? 0;
  const logs = logsQuery.data?.data ?? [];
  const totalHours = logs.reduce((acc, item) => acc + item.hoursPlayed, 0);
  const completedCount = logs.filter((item) => item.status === 'COMPLETED').length;

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Вітрина', to: '/' }, { label: 'Панель керування' }]} />

      <div className="mb-8 rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-[#131936] to-primary-950 p-6 text-white shadow-lg sm:p-8 dark:border-white/10">
        <span className="inline-block rounded-full bg-primary-500/20 px-3 py-1 text-xs font-semibold text-primary-200">
          Роль: {user?.role ?? 'USER'}
        </span>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Вітаємо, {user?.name}</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Керуйте каталогом відеоігор, відстежуйте прогрес у щоденнику проходжень та аналізуйте статистику через REST API.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/games/create">
            <Button>
              <Plus className="h-4 w-4" />
              <span>Додати гру до каталогу</span>
            </Button>
          </Link>
          <Link to="/logs/create">
            <Button variant="secondary" className="!bg-white/10 !text-white hover:!bg-white/20">
              <Plus className="h-4 w-4" />
              <span>Новий запис у щоденник</span>
            </Button>
          </Link>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-[#111522]">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Ігор у каталозі</p>
            {gamesQuery.isPending ? (
              <Skeleton className="mt-2 h-8 w-16" />
            ) : (
              <p className="mt-1 text-3xl font-extrabold text-primary-600 dark:text-primary-400">
                {totalGames}
              </p>
            )}
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-500/10 text-primary-500">
            <Library className="h-5 w-5" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-[#111522]">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Пройдено ігор</p>
            {logsQuery.isPending ? (
              <Skeleton className="mt-2 h-8 w-16" />
            ) : (
              <p className="mt-1 text-3xl font-extrabold text-emerald-500">{completedCount}</p>
            )}
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
            <Trophy className="h-5 w-5" />
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-[#111522]">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400">Награно годин</p>
            {logsQuery.isPending ? (
              <Skeleton className="mt-2 h-8 w-20" />
            ) : (
              <p className="mt-1 text-3xl font-extrabold text-amber-500">{totalHours} год.</p>
            )}
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
            <Clock className="h-5 w-5" />
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Link
          to="/games"
          className="group rounded-2xl border border-slate-200/80 bg-white p-6 transition hover:border-primary-500/50 hover:shadow-md dark:border-white/10 dark:bg-[#111522]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-500/10 text-primary-500">
              <Gamepad2 className="h-5 w-5" />
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 transition group-hover:translate-x-1 dark:text-primary-400">
              <span>Відкрити CRUD</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
          <h2 className="mt-4 text-lg font-bold">Каталог відеоігор</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Перегляд у вигляді таблиці, списку або сітки, пошук, фільтрація за жанрами, створення, редагування та видалення ігор.
          </p>
        </Link>

        <Link
          to="/logs"
          className="group rounded-2xl border border-slate-200/80 bg-white p-6 transition hover:border-primary-500/50 hover:shadow-md dark:border-white/10 dark:bg-[#111522]"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
              <BookOpen className="h-5 w-5" />
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 transition group-hover:translate-x-1 dark:text-primary-400">
              <span>Відкрити CRUD</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
          <h2 className="mt-4 text-lg font-bold">Щоденник проходжень</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Облік статусів (Граю, Пройдено, У планах, Бажане), виставлення власних оцінок, платформа та нотатки.
          </p>
        </Link>
      </div>
    </div>
  );
}