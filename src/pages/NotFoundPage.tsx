import { Link } from 'react-router';
import Button from '@/components/common/Button';

export default function NotFoundPage() {
  return (
    <section className="flex min-h-[55vh] flex-col items-center justify-center text-center">
      <p className="bg-gradient-to-r from-primary-500 to-emerald-400 bg-clip-text text-7xl font-black text-transparent sm:text-8xl">
        404
      </p>
      <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Рівень не знайдено</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-amber-200/70">
        Схоже, ви звернули не туди або ця сторінка ще не відкрита на карті.
      </p>
      <Link to="/" className="mt-6">
        <Button>Повернутися на головну</Button>
      </Link>
    </section>
  );
}
