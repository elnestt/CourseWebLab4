import { NavLink } from 'react-router';
import { useUiStore } from '@/stores/uiStore';
import { useAuthStore } from '@/stores/authStore';

const MENU_ITEMS = [
  { to: '/dashboard', icon: '📊', label: 'Панель керування', protected: true },
  { to: '/games', icon: '🎮', label: 'Каталог ігор (CRUD)', protected: true },
  { to: '/logs', icon: '📓', label: 'Щоденник проходжень', protected: true },
  { to: '/', icon: '🏠', label: 'Вітрина проєкту', protected: false },
  { to: '/about', icon: '🧩', label: 'Архітектура', protected: false },
];

export default function Sidebar() {
  const { isSidebarOpen, isSidebarCollapsed, setSidebarOpen, toggleSidebarCollapse } = useUiStore();
  const user = useAuthStore((state) => state.user);
  const visibleItems = MENU_ITEMS.filter((item) => !item.protected || Boolean(user));

  return (
    <>
      {isSidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        aria-label="Бічна навігація"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200/80 bg-white transition-all duration-200 lg:static lg:translate-x-0 dark:border-white/10 dark:bg-[#1c130c] ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isSidebarCollapsed ? 'lg:w-20' : 'w-64'}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-4 dark:border-white/10">
          {!isSidebarCollapsed && (
            <span className="text-xs font-bold uppercase tracking-wider text-amber-200/70">
              Навігація системи
            </span>
          )}
          <button
            type="button"
            onClick={toggleSidebarCollapse}
            title="Згорнути / розгорнути панель"
            className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-100 lg:flex dark:border-white/10 dark:text-amber-100/85 dark:hover:bg-white/10"
          >
            {isSidebarCollapsed ? '»' : '«'}
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Закрити меню"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-sm lg:hidden dark:border-white/10"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 p-3">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-sm shadow-primary-600/30'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-amber-100/85 dark:hover:bg-white/10'
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {user && !isSidebarCollapsed && (
          <div className="border-t border-slate-200/80 p-4 dark:border-white/10">
            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{user.name}</p>
            <p className="truncate text-[11px] text-slate-500 dark:text-amber-200/70">{user.email}</p>
          </div>
        )}
      </aside>
    </>
  );
}
