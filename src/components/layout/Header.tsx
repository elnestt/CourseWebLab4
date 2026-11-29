import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { useTheme } from '@/hooks/useTheme';

const NAV_ITEMS = [
  { to: '/', label: 'Каталог ігор' },
  { to: '/about', label: 'Архітектура проєкту' },
];

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-white/10 dark:bg-[#090b10]/85">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          to="/"
          onClick={() => setIsMenuOpen(false)}
          className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900 transition




[System.IO.File]::WriteAllText("$PWD\src\components\layout\Header.tsx", @'
import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { useTheme } from '@/hooks/useTheme';

const NAV_ITEMS = [
  { to: '/', label: 'Каталог ігор' },
  { to: '/about', label: 'Архітектура проєкту' },
];

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-white/10 dark:bg-[#090b10]/85">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          to="/"
          onClick={() => setIsMenuOpen(false)}
          className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900 transition active:scale-95 dark:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-base text-white shadow-sm shadow-primary-600/30">
            🎮
          </span>
          <span>
            Game<span className="text-primary-600 dark:text-primary-400">Tracker</span>
          </span>
        </Link>

        {/* Десктопна навігація */}
        <nav aria-label="Головна навігація" className="hidden items-center gap-2 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2 text-sm font-semibold transition-all active:scale-95 ${
                  isActive
                    ? 'bg-primary-600/15 text-primary-600 dark:bg-primary-500/20 dark:text-primary-300'
                    : 'text-slate-600 hover:bg-slate-100 active:bg-slate-200/80 dark:text-slate-300 dark:hover:bg-white/10 dark:active:bg-white/15'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Перемкнути тему"
            className="ml-2 cursor-pointer rounded-xl border border-slate-200 bg-slate-100/80 px-3 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-primary-500/60 hover:bg-primary-500/15 hover:text-primary-600 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-primary-400/60 dark:hover:bg-primary-500/20 dark:hover:text-primary-300"
          >
            {theme === 'dark' ? '☀️ Світла' : '🌙 Темна'}
          </button>
        </nav>

        {/* Мобільна панель кнопок */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Перемкнути тему"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-100/80 text-base transition-all hover:border-primary-500/60 hover:bg-primary-500/15 hover:shadow-sm hover:shadow-primary-500/20 active:scale-90 active:bg-primary-500/25 dark:border-white/10 dark:bg-white/5 dark:hover:border-primary-400/60 dark:hover:bg-primary-500/20"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Відкрити меню"
            aria-expanded={isMenuOpen}
            className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border text-lg font-bold transition-all active:scale-90 ${
              isMenuOpen
                ? 'border-primary-500/60 bg-primary-500/15 text-primary-600 shadow-sm shadow-primary-500/20 dark:border-primary-400/60 dark:bg-primary-500/20 dark:text-primary-300'
                : 'border-slate-200 bg-slate-100/80 text-slate-800 hover:border-primary-500/60 hover:bg-primary-500/15 hover:text-primary-600 hover:shadow-sm hover:shadow-primary-500/20 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:border-primary-400/60 dark:hover:bg-primary-500/20 dark:hover:text-primary-300'
            }`}
          >
            {isMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Випадне мобільне меню */}
      {isMenuOpen && (
        <nav
          aria-label="Мобільна навігація"
          className="space-y-1.5 border-t border-slate-200/80 bg-white px-4 py-3 md:hidden dark:border-white/10 dark:bg-[#0d111d]"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setIsMenuOpen(false)}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-sm shadow-primary-600/30'
                    : 'text-slate-700 hover:bg-slate-100 active:bg-slate-200/80 dark:text-slate-200 dark:hover:bg-white/10 dark:active:bg-white/20'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}