import { useOnlineStore } from '@/stores/onlineStore';

interface OnlineStatusBadgeProps {
  userId: number;
  showLabel?: boolean;
}

export default function OnlineStatusBadge({ userId, showLabel = true }: OnlineStatusBadgeProps) {
  const isOnline = useOnlineStore((state) => state.onlineUserIds.includes(Number(userId)));

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
        isOnline
          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
          : 'border-stone-500/30 bg-stone-500/10 text-stone-600 dark:text-stone-400'
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          isOnline ? 'animate-pulse bg-emerald-500' : 'bg-stone-400'
        }`}
      />
      {showLabel && <span>{isOnline ? 'У таверні (Online)' : 'Поза таверною'}</span>}
    </span>
  );
}