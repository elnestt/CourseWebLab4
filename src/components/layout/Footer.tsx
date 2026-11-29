import { APP_NAME } from '@/constants';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white/60 py-8 text-sm text-slate-500 backdrop-blur dark:border-white/10 dark:bg-[#090b10]/80 dark:text-slate-400">
      <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
          <p>
            © {new Date().getFullYear()}{' '}
            <strong className="font-semibold text-slate-800 dark:text-slate-200">{APP_NAME}</strong>{' '}
            — Скопін Денис (група ІПЗ-41)
          </p>
        </div>
        <div className="flex items-center gap-5 text-xs font-medium">
          <a
            href="https://game-tracker-api-bv16.onrender.com/api-docs"
            target="_blank"
            rel="noreferrer"
            className="text-slate-600 transition-colors hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400"
          >
            Swagger API
          </a>
          <a
            href="mailto:denys.skopin@example.com"
            className="text-primary-600 transition-colors hover:underline dark:text-primary-400"
          >
            denys.skopin@example.com
          </a>
        </div>
      </div>
    </footer>
  );
}
