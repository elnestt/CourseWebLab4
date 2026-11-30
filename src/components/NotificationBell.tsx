import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bell, CheckCheck, Sparkles, X } from 'lucide-react';
import { selectUnreadCount, useNotificationsStore } from '@/stores/notificationsStore';
import { useSocketEvent } from '@/hooks/useSocketEvent';

interface NotificationPayload {
  type?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  message: string;
}

const WELCOME_SEEN_KEY = 'questlog-welcome-notification-shown';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 68, right: 24 });
  const btnRef = useRef<HTMLButtonElement>(null);

  const notifications = useNotificationsStore((state) => state.notifications);
  const unreadCount = useNotificationsStore(selectUnreadCount);
  const { add, markAsRead, markAllAsRead } = useNotificationsStore.getState();

  useSocketEvent<NotificationPayload>('notification', (data) => {
    const isWelcome = data.message.includes('Зв’язок із Таверною встановлено');
    if (isWelcome) {
      if (sessionStorage.getItem(WELCOME_SEEN_KEY)) return;
      sessionStorage.setItem(WELCOME_SEEN_KEY, '1');
    }

    add({
      type: data.type ?? 'info',
      title: data.title ?? 'Вісник гільдії',
      message: data.message,
    });
  });

  const updatePosition = () => {
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      top: Math.round(rect.bottom + 10),
      right: Math.max(16, Math.round(window.innerWidth - rect.right)),
    });
  };

  const handleToggle = () => {
    if (!isOpen) updatePosition();
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const onResize = () => updatePosition();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={handleToggle}
        aria-label={`Сповіщення: непрочитаних ${unreadCount}`}
        aria-expanded={isOpen}
        className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-amber-900/25 bg-[#fbf5e7] text-amber-900 transition hover:border-amber-600 dark:border-amber-500/25 dark:bg-[#221810] dark:text-amber-300"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="wax-seal absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-amber-100">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen &&
        createPortal(
          <div className="fixed inset-0 z-50" onClick={() => setIsOpen(false)}>
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'fixed',
                top: `${coords.top}px`,
                right: `${coords.right}px`,
                width: '360px',
                maxWidth: 'calc(100vw - 32px)',
              }}
              className="parchment-card overflow-hidden rounded-2xl border-2 border-amber-600/40 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-amber-900/20 bg-amber-900/10 px-4 py-3 dark:border-amber-500/20 dark:bg-black/30">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <h3 className="font-medieval text-lg font-bold">Гільдійські вісті</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-amber-800 transition hover:bg-amber-900/10 dark:text-amber-300 dark:hover:bg-amber-500/10"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      <span>Прочитати всі</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="Закрити сповіщення"
                    className="cursor-pointer rounded-lg p-1 text-amber-900/70 hover:bg-amber-900/10 dark:text-amber-200/70"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <ul className="max-h-96 divide-y divide-amber-900/15 overflow-y-auto dark:divide-amber-500/15">
                {notifications.length === 0 && (
                  <li className="p-6 text-center text-xs text-amber-900/70 dark:text-amber-200/65">
                    Нових вістей від гільдії поки немає
                  </li>
                )}
                {notifications.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => markAsRead(n.id)}
                      className={`block w-full cursor-pointer px-4 py-3 text-left transition hover:bg-amber-900/10 dark:hover:bg-amber-500/10 ${
                        n.read ? 'opacity-70' : 'bg-amber-500/15'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#2b1d12] dark:text-amber-100">
                          {n.title}
                        </span>
                        {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />}
                      </div>
                      <span className="mt-1 block text-xs leading-relaxed text-[#3a2718] dark:text-amber-200/85">
                        {n.message}
                      </span>
                      <span className="mt-1.5 block text-[10px] text-amber-900/55 dark:text-amber-300/50">
                        {new Date(n.timestamp).toLocaleTimeString('uk-UA')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}