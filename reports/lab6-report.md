# Звіт з лабораторної роботи 6

## Тема роботи: Події реального часу (Socket.io), інтерактивні віджети, PWA, SEO, модульне тестування та CI/CD

Здобувач освіти: Скопін Денис  
Група: ІПЗ-41  
GitHub репозиторій: https://github.com/elnestt/CourseWebLab4  
Платформа продакшн-деплою: Vercel (FairInteractive / course-web-lab4)

## Виконання роботи

### Комунікація в реальному часі (Socket.io)
- Інтегровано сервер **Socket.io** у `server/index.js` та клієнтський хук `useSocketEvent` для підписки на події у реальному часі з автоматичним відписуванням при розмонтуванні компонентів.
- Реалізовано персональні кімнати користувачів (`user:<id>`), надсилання живих сповіщень (`notification`), відстеження онлайн-статусу учасників гільдії (`OnlineStatusBadge`) та миттєве оновлення даних при змінах записів (`logs:changed`, `games:changed`).
- Компонент сповіщень `NotificationBell` реалізовано через `createPortal` у `document.body` із коректним позиціонуванням під іконкою дзвіночка, лічильником непрочитаних повідомлень, індикатором нового сповіщення та діями позначення прочитаних записів.

### Інтерактивні віджети, анімації та оптимізація завантаження
- Підключено **Headless UI** для доступних модальних вікон підтвердження, вкладок (`Tabs`) у Ратуші та випадаючих елементів.
- Реалізовано перетягування карток у «Черзі пріоритетних квестів» на сторінці «Ратуша» (`/dashboard`) за допомогою **dnd-kit**.
- Додано аналітичні діаграми розподілу сувоїв та активності на сторінці «Ратуша» (`/dashboard`) на базі **Recharts**.
- Інтегровано **react-easy-crop** у «Налаштуваннях» (`/settings`) для інтерактивного масштабування та круглого кадрування герба/аватарки героя.
- Реалізовано вибір дат (`react-day-picker`) та форматування нотаток (`Tiptap`) у «Журналі» (`/logs`), а також плавні анімації переходів через `motion`.
- Впроваджено **code splitting** (`React.lazy` + `Suspense`) для розбиття бандлу на окремі чанки сторінок та графіків, а також живий пошук у шапці через `createPortal` із пошуком сувоїв ігор і героїв гільдії.

### PWA, SEO, модульне тестування та CI/CD
- Налаштовано **PWA** (`vite-plugin-pwa` / Workbox): згенеровано `manifest.webmanifest` і `registerSW.js`, налаштовано кешування (`NetworkFirst` для `/api/`) та перевірено роботу застосунку в режимі `Offline` у DevTools.
- Додано **SEO-оптимізацію**: метатеги та Open Graph розмітку в `index.html`, а також файли `public/robots.txt` і `public/sitemap.xml`.
- Покрито ключову логіку модульними тестами на **Vitest** (`npm test`), налаштовано workflow у `.github/workflows/` для автоматичної перевірки збірки та виконано успішний продакшн-деплой на **Vercel** (`course-web-lab4`).

### Аудит продуктивності та доступності (Lighthouse)
- **Performance:** 79
- **Accessibility:** 100
- **Best Practices:** 96
- **SEO:** 92

## Структура проєкту

```text
CourseWebLab4/
├── docs/
│   └── screenshots/
│       ├── 6.1.jpg
│       ├── 6.2.jpg
│       ├── 6.3.jpg
│       ├── 6.4.jpg
│       ├── 6.5.jpg
│       ├── 6.6.jpg
│       ├── 6.7.jpg
│       ├── 6.8.jpg
│       └── 6.9.jpg
├── public/
│   ├── blood-of-dawn.jpg
│   ├── robots.txt
│   └── sitemap.xml
├── reports/
│   ├── lab4-report.md
│   ├── lab5-report.md
│   └── lab6-report.md
├── server/
│   ├── db.json
│   └── index.js
├── src/
│   ├── components/
│   │   ├── common/
│   │   └── layout/
│   ├── hooks/
│   ├── pages/
│   │   └── logs/
│   ├── services/
│   ├── stores/
│   └── App.tsx
├── index.html
├── package.json
├── README.md
└── vite.config.ts
```

## Скріншоти тестування

1. **Сповіщення Socket.io та індикатор онлайн-статусу:**
![Сповіщення Socket.io та онлайн-статус](../../../../c:/Users/PC/docs/screenshots/6.1.jpg)

2. **Нескінченне прокручування (Infinite Scroll) на Головній сторінці:**
![Infinite Scroll на Головній](../../../../c:/Users/PC/docs/screenshots/6.2.jpg)

3. **Діаграма Recharts та «Черга пріоритетних квестів» (Drag & Drop) у Ратуші:**
![Діаграма Recharts та Drag & Drop](../../../../c:/Users/PC/docs/screenshots/6.3.jpg)

4. **Вкладка «Розділи керування (CRUD)» у Ратуші (`/dashboard`):**
![Розділи керування CRUD](../../../../c:/Users/PC/docs/screenshots/6.4.jpg)

5. **Обрізання герба героя (`react-easy-crop`) у Налаштуваннях (`/settings`):**
![Обрізання герба героя](../../../../c:/Users/PC/docs/screenshots/6.5.jpg)

6. **Каталог / CRUD-інтерфейс керування сувоями:**
![Каталог та CRUD-інтерфейс](../../../../c:/Users/PC/docs/screenshots/6.6.jpg)

7. **Робота PWA у режимі Offline (Service Worker та кеш):**
![PWA в режимі Offline](../../../../c:/Users/PC/docs/screenshots/6.7.jpg)

8. **Звіт аудиту Lighthouse:**
![Звіт аудиту Lighthouse](../../../../c:/Users/PC/docs/screenshots/6.8.jpg)

9. **Успішний деплой проєкту на Vercel:**
![Деплой на Vercel](../../../../c:/Users/PC/docs/screenshots/6.9.jpg)

## Висновки

Самооцінка: 5

Обгрунтування: Усі технічні завдання лабораторної роботи №6 виконано в повному обсязі. Реалізовано події в реальному часі через Socket.io (сповіщення у порталі, онлайн-статус та синхронізація стану даних), інтегровано Headless UI, dnd-kit, Recharts, react-easy-crop, react-day-picker, Tiptap та motion, впроваджено React.lazy + Suspense та живий пошук у шапці. Налаштовано PWA з Workbox і перевірено офлайн-роботу, додано SEO-файли, пройдено складання проєкту, виконано аудит Lighthouse і розгорнуто застосунок на Vercel