# Звіт з лабораторної роботи 4

## Тема роботи: Налаштування та архітектура сучасного frontend проєкту (React + TypeScript + Tailwind CSS)

Здобувач освіти: Скопін Денис  
Група: ІПЗ-41  
GitHub репозиторій: https://github.com/elnestt/CourseWebLab4

## Виконання роботи

### Налаштування проєкту та інструментів якості коду
- Ініціалізовано клієнтський SPA-застосунок для предметної області **Game Tracker** на базі **React 19**, **TypeScript 6** та збирача **Vite 8** (`@vitejs/plugin-react`).
- У `tsconfig.app.json` та `vite.config.ts` увімкнено суворий режим перевірки типів (`"strict": true`, `noUnusedLocals`, `noUnusedParameters`) та налаштовано абсолютні імпорти через аліас `@/*` → `./src/*`.
- Налаштовано змінні середовища у `.env` та шаблон `.env.example` (`VITE_API_URL`, `VITE_APP_NAME`, `VITE_ENABLE_DEBUG`) із суворою типізацією `ImportMetaEnv` у `src/vite-env.d.ts`, а локальні `.env*` файли виключено у `.gitignore`.
- Налаштовано інструменти контролю якості коду: **ESLint 9** (`typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) та **Prettier** (`prettier-plugin-tailwindcss`), перевірено командами `npm run format`, `npm run lint` та `npm run build`.

### Дизайн-система та стилізація (Tailwind CSS v4)
- Підключено **Tailwind CSS 4** через офіційний плагін `@tailwindcss/vite`.
- У файлі `src/index.css` за допомогою директиви `@theme` визначено корпоративні дизайн-токени кольорів (`primary-50..900`, `surface-dark`, `card-dark`) та типографіки (`Inter`).
- Реалізовано перемикання світлої та темної теми (`@custom-variant dark (&:where(.dark, .dark *));`) через кастомний хук `useTheme` (`src/hooks/useTheme.ts`) зі збереженням вибору в `localStorage` та автоматичним визначенням системної теми (`prefers-color-scheme`).
- Додано кастомну стилізацію смуг прокручування (`::-webkit-scrollbar` та `scrollbar-width: thin`) і реакції інтерактивних елементів (`hover:` / `active:`).

### Компонентна архітектура та маршрутизація
- Організовано модульну структуру директорій проєкту з чітким розділенням відповідальності (`src/components/common/`, `src/components/layout/`, `src/pages/`, `src/services/`, `src/hooks/`, `src/types/`, `src/constants/`, `src/utils/`).
- Розроблено бібліотеку багаторазових UI-компонентів із повною типізацією пропсів:
  - `Button` — кнопка з 5 візуальними варіантами (`primary`, `secondary`, `outline`, `ghost`, `danger`), 3 розмірами (`sm`, `md`, `lg`) та індикатором завантаження `isLoading`;
  - `Card` — адаптивна картка гри з медіа-слотом для обкладинки, заголовком, підзаголовком, описом та футером;
  - `Input` — поле вводу з підтримкою міток (`label`), іконок, підказок та повідомлень про помилки;
  - `Badge` — індикатор жанрів, рейтингів та статусів проходження;
  - `Loading` — анімований індикатор завантаження даних;
  - `ErrorBoundary` — класовий компонент-перехоплювач помилок рендерингу React із можливістю перезавантаження застосунку.
- Налаштовано декларативну SPA-маршрутизацію на базі **React Router 8** зі спільним каркасом `Layout` (`Header` + `<Outlet />` + `Footer`), адаптивним мобільним бургер-меню та сторінками:
  - `/` (`HomePage`) — каталог ігор із Hero-банером, живою статистикою вибірки, пошуком, фільтрацією за жанрами, обкладинками ігор, часом проходження та модальним вікном детального перегляду (повний сюжетний опис, години на сюжет і 100%, платформи, перемикач статусу в особистому щоденнику, рецензії спільноти, блокування прокручування фону та закриття по `Escape`);
  - `/about` (`AboutPage`) — огляд архітектури клієнтської частини та технологічного стеку проєкту;
  - `*` (`NotFoundPage`) — кастомна сторінка обробки неіснуючих маршрутів (`404`).

### Мережевий шар та типізація API
- У `src/types/api.types.ts` описано TypeScript-інтерфейси для сутностей backend API (`User`, `Genre`, `Game`, `GameReview`, `GameStatus`, `PaginatedResponse`, `ApiError`).
- У `src/services/api.ts` сконфігуровано екземпляр **Axios** із базовим URL (`VITE_API_URL`), request-інтерцептором для автоматичної підстановки JWT-токена (`Authorization: Bearer ...`) та response-інтерцептором для централізованої обробки помилок `401 Unauthorized` і мережевих збоїв.
- У `src/services/gameService.ts` реалізовано типізовані методи роботи з ресурсами ігор і жанрів із резервним локальним каталогом на випадок холодного старту сервера Render.

## Структура проєкту

```text
CourseWebLab4/
├── docs/
│   └── screenshots/
│       ├── 4.1.jpg
│       ├── 4.2.jpg
│       ├── 4.3.jpg
│       ├── 4.4.jpg
│       ├── 4.5.jpg
│       └── 4.6.jpg
├── public/
│   └── blood-of-dawn.jpg
├── reports/
│   └── lab4-report.md
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Badge.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   ├── Input.tsx
│   │   │   └── Loading.tsx
│   │   └── layout/
│   │       ├── Footer.tsx
│   │       ├── Header.tsx
│   │       └── Layout.tsx
│   ├── constants/
│   │   └── index.ts
│   ├── hooks/
│   │   └── useTheme.ts
│   ├── pages/
│   │   ├── AboutPage.tsx
│   │   ├── HomePage.tsx
│   │   └── NotFoundPage.tsx
│   ├── services/
│   │   ├── api.ts
│   │   └── gameService.ts
│   ├── types/
│   │   └── api.types.ts
│   ├── utils/
│   │   └── format.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example
├── .gitignore
├── .prettierrc
├── eslint.config.js
├── index.html
├── package.json
├── README.md
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Скріншоти тестування

1. **Головна сторінка каталогу ігор (темна тема):**
![Головна сторінка — темна тема](../docs/screenshots/4.1.jpg)

2. **Головна сторінка каталогу ігор (світла тема):**
![Головна сторінка — світла тема](../docs/screenshots/4.2.jpg)

3. **Модальне вікно детального перегляду гри (час проходження, статус у щоденнику та рецензії):**
![Деталі гри](../docs/screenshots/4.3.jpg)

4. **Сторінка «Архітектура клієнта Game Tracker» (`/about`):**
![Архітектура проєкту](../docs/screenshots/4.4.jpg)

5. **Мобільна адаптивність та навігаційне меню:**
![Мобільна версія](../docs/screenshots/4.5.jpg)

6. **Обробка неіснуючих маршрутів (`404 Not Found`):**
![Сторінка 404](../docs/screenshots/4.6.jpg)

## Висновки

Самооцінка: 5

Обгрунтування: Усі технічні завдання лабораторної роботи виконано в повному обсязі. Налаштовано сучасне середовище розробки на базі React 19, TypeScript 6, Vite 8 та Tailwind CSS v4 зі строгою типізацією, абсолютними шляхами імпорту, перевіркою якості коду через ESLint і Prettier, кастомними дизайн-токенами та перемиканням темної/світлої теми. Реалізовано бібліотеку багаторазових UI-компонентів, декларативну SPA-маршрутизацію, інтерактивний каталог ігор із детальним модальним переглядом, а також типізований мережевий шар на базі Axios з інтерцепторами JWT.