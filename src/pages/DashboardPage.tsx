import { lazy, Suspense } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Clock, FolderKanban, Plus, Trophy } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { gamesService } from '@/services/games.service';
import { genresService } from '@/services/genres.service';
import { logsService } from '@/services/logs.service';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Tabs from '@/components/common/Tabs';
import Loading from '@/components/common/Loading';
import QuestPriorityBoard from '@/components/QuestPriorityBoard';

const StatsChart = lazy(() => import('@/components/StatsChart'));

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  const gamesQuery = useQuery({
    queryKey: ['games', 'dashboard-summary'],
    queryFn: () => gamesService.getAll({ page: 1, limit: 1 }),
  });

  const genresQuery = useQuery({
    queryKey: ['genres'],
    queryFn: genresService.getAll,
  });

  const logsQuery = useQuery({
    queryKey: ['logs', 'dashboard-summary'],
    queryFn: () => logsService.getAll({ page: 1, limit: 50 }),
  });

  const totalGames = gamesQuery.data?.pagination.total ?? 0;
  const logs = logsQuery.data?.data ?? [];
  const completedLogs = logs.filter((l) => l.status === 'COMPLETED').length;
  const totalHours = logs.reduce((acc, l) => acc + l.hoursPlayed, 0);

  const chartData = (genresQuery.data ?? []).slice(0, 7).map((g, idx) => ({
    name: g.name.split('/')[0].trim(),
    value: Math.max(12, 140 - idx * 17),
  }));

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Дошка квестів', to: '/' }, { label: 'Ратуша' }]} />

      <div className="parchment-card mb-6 rounded-3xl p-6 sm:p-8">
        <Badge variant="primary">Роль: {user?.role ?? 'ADMIN'}</Badge>
        <h1 className="font-medieval mt-3 text-3xl font-bold sm:text-4xl">
          Вітаємо у Ратуші, {user?.name ?? 'Магістре'}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#3a2718] dark:text-amber-100/80">
          Керуйте реєстром сувоїв, аналізуйте активність гільдії у реальному часі та впорядковуйте
          пріоритетні контракти.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/games/create">
            <Button>
              <Plus className="h-4 w-4" />
              <span>Додати сувій до реєстру</span>
            </Button>
          </Link>
          <Link to="/logs/create">
            <Button variant="secondary">
              <Plus className="h-4 w-4" />
              <span>Новий запис у Журнал</span>
            </Button>
          </Link>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="parchment-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-amber-900/70 dark:text-amber-300/70">
              Сувоїв у каталозі
            </span>
            <FolderKanban className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="font-medieval mt-2 text-3xl font-bold">{totalGames}</p>
        </div>

        <div className="parchment-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-amber-900/70 dark:text-amber-300/70">
              Завершено квестів
            </span>
            <Trophy className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="font-medieval mt-2 text-3xl font-bold text-emerald-700 dark:text-emerald-400">
            {completedLogs}
          </p>
        </div>

        <div className="parchment-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-amber-900/70 dark:text-amber-300/70">
              Награно годин
            </span>
            <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="font-medieval mt-2 text-3xl font-bold text-amber-700 dark:text-amber-400">
            {totalHours} год.
          </p>
        </div>
      </div>

      <Tabs
        items={[
          {
            label: 'Аналітика та пріоритети',
            content: (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Suspense fallback={<Loading />}>
                  <StatsChart data={chartData} title="Розподіл сувоїв за гільдійськими шляхами" />
                </Suspense>
                <QuestPriorityBoard />
              </div>
            ),
          },
          {
            label: 'Розділи керування (CRUD)',
            content: (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Link
                  to="/games"
                  className="parchment-card group rounded-2xl p-6 transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600/15 text-amber-700 dark:text-amber-400">
                      <FolderKanban className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-bold text-amber-700 group-hover:underline dark:text-amber-400">
                      Відкрити реєстр →
                    </span>
                  </div>
                  <h2 className="font-medieval text-xl font-bold">Реєстр сувоїв (Каталог ігор)</h2>
                  <p className="mt-1 text-xs text-[#3a2718] dark:text-amber-100/75">
                    Перегляд, пошук, фільтрація за жанрами, створення, редагування та видалення ігор.
                  </p>
                </Link>

                <Link
                  to="/logs"
                  className="parchment-card group rounded-2xl p-6 transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600/15 text-amber-700 dark:text-amber-400">
                      <BookOpen className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-bold text-amber-700 group-hover:underline dark:text-amber-400">
                      Відкрити журнал →
                    </span>
                  </div>
                  <h2 className="font-medieval text-xl font-bold">Журнал квестів</h2>
                  <p className="mt-1 text-xs text-[#3a2718] dark:text-amber-100/75">
                    Облік статусів, виставлення власних оцінок, платформа, календар дат і нотатки.
                  </p>
                </Link>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}