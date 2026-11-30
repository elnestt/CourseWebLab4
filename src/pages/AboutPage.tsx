import { Link } from 'react-router';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';

const TECH_STACK = [
  {
    name: 'React 19',
    tag: 'UI Library',
    desc: 'Компонентна архітектура з підтримкою сучасних хуків, суворої типізації пропсів та рефів без зайвих обгорток.',
  },
  {
    name: 'TypeScript 6',
    tag: 'Type Safety',
    desc: 'Контракти інтерфейсів для відповідей REST API, пагінації та стану застосунку з абсолютними імпортами @/.',
  },
  {
    name: 'Vite 8',
    tag: 'Build Tool',
    desc: 'Миттєвий запуск dev-сервера на нативних ES-модулях та оптимізована продакшн-збірка на базі Rolldown.',
  },
  {
    name: 'Tailwind CSS 4',
    tag: 'Styling',
    desc: 'Utility-first підхід, кастомні токени дизайну через @theme, адаптивні сітки та перемикання dark-режиму.',
  },
  {
    name: 'React Router 8',
    tag: 'Routing',
    desc: 'Декларативна SPA-маршрутизація зі спільним каркасом Layout та вкладеними сторінками через Outlet.',
  },
  {
    name: 'Axios + Interceptors',
    tag: 'Networking',
    desc: 'Автоматичне підставляння JWT-токена в заголовки запитів та централізована обробка помилок HTTP 401.',
  },
];

export default function AboutPage() {
  return (
    <section className="space-y-8">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-white/10 dark:bg-[#1c130c]">
        <Badge variant="primary" className="mb-3">
          Лабораторна робота № 4 • Frontend Architecture
        </Badge>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
          Архітектура клієнта Game Tracker
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-amber-100/85">
          Клієнтська частина вебзастосунку для обліку проходження відеоігор, керування ігровим
          беклогом, оцінювання та публікації рецензій. Інтегрується із серверним REST API та
          WebSocket-сервером на Render, розробленими у лабораторних роботах 1–3.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/">
            <Button>Перейти до каталогу ігор</Button>
          </Link>
          <a
            href="https://game-tracker-api-bv16.onrender.com/api-docs"
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="outline">Відкрити Swagger API ↗</Button>
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TECH_STACK.map((item) => (
          <Card key={item.name} title={item.name} subtitle={item.tag}>
            <p className="leading-relaxed">{item.desc}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
