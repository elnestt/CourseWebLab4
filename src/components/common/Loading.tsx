interface LoadingProps {
  text?: string;
  fullScreen?: boolean;
}

export default function Loading({
  text = 'Завантаження даних...',
  fullScreen = false,
}: LoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? 'min-h-[60vh]' : 'py-12'
      }`}
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600 dark:border-amber-500/20 dark:border-t-primary-500" />
      <p className="text-sm font-medium text-gray-600 dark:text-amber-200/70">{text}</p>
    </div>
  );
}
