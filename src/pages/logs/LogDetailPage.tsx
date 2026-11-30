import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { logsService } from '@/services/logs.service';
import { getErrorMessage } from '@/utils/error';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import ErrorAlert from '@/components/common/ErrorAlert';
import Skeleton from '@/components/common/Skeleton';

export default function LogDetailPage() {
  const { id } = useParams();
  const logId = Number(id);

  const { data: log, isPending, isError, error, refetch } = useQuery({
    queryKey: ['logs', logId],
    queryFn: () => logsService.getById(logId),
    enabled: Number.isFinite(logId),
  });

  if (isPending) return <Skeleton className="h-72 w-full rounded-3xl" />;

  if (isError || !log) {
    return (
      <ErrorAlert
        title="Запис не знайдено"
        message={isError ? getErrorMessage(error) : 'Запис у щоденнику відсутній'}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumbs
        items={[
          { label: 'Головна', to: '/' },
          { label: 'Щоденник', to: '/logs' },
          { label: log.game?.title ?? `Запис #${log.id}` },
        ]}
      />

      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-md sm:p-8 dark:border-white/10 dark:bg-[#1c130c]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge variant="primary">{log.status}</Badge>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              {log.game?.title ?? `Гра #${log.gameId}`}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Оновлено: {new Date(log.updatedAt).toLocaleString('uk-UA')}
            </p>
          </div>
          {typeof log.rating === 'number' && (
            <Badge variant="success" className="px-3.5 py-1.5 text-sm">
              Моя оцінка: Рейтинг {log.rating.toFixed(1)}
            </Badge>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
            <p className="text-xs uppercase text-amber-200/70">Награно часу</p>
            <p className="mt-1 text-xl font-extrabold">{log.hoursPlayed} год.</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">
            <p className="text-xs uppercase text-amber-200/70">Платформа</p>
            <p className="mt-1 text-xl font-extrabold">{log.platform}</p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="mb-2 text-xs font-bold uppercase text-amber-200/70">Особисті нотатки</h2>
          <p className="rounded-2xl border border-slate-200/70 bg-slate-50/60 p-4 text-sm text-slate-700 dark:border-white/10 dark:bg-white/[0.02] dark:text-amber-100/85">
            {log.notes || 'Нотаток до цього проходження ще не додано.'}
          </p>
        </div>

        <div className="mt-6 flex justify-between border-t border-slate-200/80 pt-5 dark:border-white/10">
          <Link to="/logs">
            <Button variant="secondary">← До щоденника</Button>
          </Link>
          <Link to={`/logs/${log.id}/edit`}>
            <Button>Редагувати запис</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}