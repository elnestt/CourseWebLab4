# Звіт до лабораторної роботи №6
**Проєкт:** QuestLog — клієнт-серверний вебзастосунок у стилістиці гільдії шукачів пригод  
**Репозиторій:** https://github.com/elnestt/CourseWebLab4  
**Платформа продакшн-деплою:** Vercel (FairInteractive / course-web-lab4)  
**Дата виконання:** 30 листопада 2026 р.

## 1. Мета роботи
Реалізувати події в реальному часі через Socket.io, розширити інтерфейс компонентами Headless UI, dnd-kit, Recharts, react-easy-crop, react-day-picker, Tiptap та motion, впровадити code splitting (React.lazy + Suspense), PWA (VitePWA + Workbox), SEO, модульні тести (Vitest), CI/CD та деплой на Vercel.

## 2. Реалізований функціонал
- Socket.io: сповіщення в реальному часі, індикатор онлайну та миттєве оновлення даних.
- Інтерфейс і стани: діаграми Recharts і черга пріоритетів Drag & Drop (dnd-kit) у Ратуші, вкладки та модалки Headless UI, обрізання герба героя (react-easy-crop) у Налаштуваннях, календар і редактор у Журналі, живий пошук сувоїв і героїв гільдії через createPortal.
- PWA, SEO, тести та CI/CD: маніфест PWA і Service Worker (Workbox), метатеги, Open Graph, robots.txt, sitemap.xml, тести Vitest, GitHub Actions і деплой на Vercel.

## 3. Показники Lighthouse
- Performance: 79
- Accessibility: 100
- Best Practices: 96
- SEO: 92

## 4. Скріншоти (docs/screenshots/)
1. ../docs/screenshots/6.1.jpg — сповіщення Socket.io та індикатор онлайну.
2. ../docs/screenshots/6.2.jpg — Infinite Scroll на Головній.
3. ../docs/screenshots/6.3.jpg — діаграма Recharts та Drag & Drop черга у Ратуші.
4. ../docs/screenshots/6.4.jpg — вкладка «Розділи керування (CRUD)» у Ратуші.
5. ../docs/screenshots/6.5.jpg — обрізання герба героя (react-easy-crop).
6. ../docs/screenshots/6.6.jpg — каталог / CRUD-інтерфейс та модальні діалоги.
7. ../docs/screenshots/6.7.jpg — робота PWA у режимі Offline.
8. ../docs/screenshots/6.8.jpg — звіт аудиту Lighthouse.
9. ../docs/screenshots/6.9.jpg — деплой проєкту на Vercel.