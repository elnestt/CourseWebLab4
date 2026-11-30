import Button from './Button';

interface ErrorAlertProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export default function ErrorAlert({
  title = 'Помилка завантаження даних',
  message,
  onRetry,
}: ErrorAlertProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-rose-700 sm:flex-row sm:items-center dark:text-rose-300"
    >
      <div>
        <h3 className="text-sm font-bold">{title}</h3>
        <p className="mt-1 text-xs opacity-90">{message}</p>
      </div>
      {onRetry && (
        <Button size="sm" variant="danger" onClick={onRetry}>
          Спробувати ще раз
        </Button>
      )}
    </div>
  );
}
