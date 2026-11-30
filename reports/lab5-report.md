# Звіт з лабораторної роботи 5

## Тема роботи: Управління станом, маршрутизація, авторизація та інтеграція з REST API у React-застосунку

Здобувач освіти: Скопін Денис  
Група: ІПЗ-41  
GitHub репозиторій: https://github.com/elnestt/CourseWebLab4

## Виконання роботи

### Архітектура та клієнт-серверна взаємодія
- Розроблено повнофункціональний вебзастосунок **QuestLog** (гільдійська дошка квестів та літопис ігрових проходжень) на базі **React 19**, **TypeScript 6**, **Vite 8** та **Tailwind CSS v4**.
- Реалізовано власний backend-сервер на **Node.js + Express** (`server/index.js`) із локальним JSON-сховищем (`server/db.json`), хешуванням паролів (`crypto.scryptSync`) та аутентифікацією на основі **JWT** (`accessToken` та `refreshToken`).
- Інтегровано зовнішні ігрові API (**SteamSpy API** та **Steam Store Search / AppDetails API** із підтримкою опціонального **RAWG API**), що забезпечує стартовий каталог на 2 400+ ігор та живий пошук по всій базі Steam із підвантаженням детальних описів, студій розробки та рейтингів.

### Управління станом та мережевий шар
- Для управління станом аутентифікації використано **Zustand** (`src/stores/authStore.ts`) із персистентним збереженням даних користувача та токенів у `localStorage`.
- Для кешування запитів, пагінації, фонового оновлення та інвалідації кешу після мутацій використано **TanStack Query (React Query)**.
- Сконфігуровано типізований сервісний шар на базі **Axios** (`src/services/api.ts`, `auth.service.ts`, `games.service.ts`, `genres.service.ts`, `logs.service.ts`, `favorites.service.ts`, `users.service.ts`) із request-інтерцептором для автоматичної передачі заголовка `Authorization: Bearer <token>` та сповіщеннями через **React Hot Toast**.

### Авторизація, рольова модель та захищені маршрути
- Реалізовано сторінки входу (`/login`) та реєстрації (`/register`) з валідацією введених даних.
- Впроваджено компонент захисту маршрутів `ProtectedRoute` (`src/components/ProtectedRoute.tsx`) із розмежуванням прав доступу за ролями:
  - **Гість** — перегляд «Дошки квестів» (`/`), деталей сувоїв (`/game/:id`), списку учасників «Гільдії» (`/players`), публічних профілів (`/users/:id`) та глобальний пошук у шапці;
  - **Користувач (`USER`)** — ведення особистого «Журналу квестів» (`/logs`, повний CRUD записів із вибором статусу, платформи, оцінки та награних годин), скріплення улюблених ігор печаткою (`/api/favorites`), редагування профілю, опису «Про себе» та зміна пароля (`/profile`, `/settings`);
  - **Адміністратор / Магістр гільдії (`ADMIN`)** — доступ до панелі керування «Ратуша» (`/dashboard`) та керування «Реєстром сувоїв» (`/games` — додавання, редагування та видалення ігор у каталозі).

### Середньовічна дизайн-система та UI/UX
- Оформлено інтерфейс у стилістиці середньовічної гільдії шукачів пригод **QuestLog**:
  - створено векторний герб-логотип `BrandLogo` (`src/components/common/BrandLogo.tsx`) та кастомний `favicon.svg`;
  - підключено шрифтову пару з підтримкою кирилиці **Cormorant Garamond** (заголовки) та **Lora** (основний текст);
  - реалізовано текстури дубової дошки (`.quest-board-wood`), пергаментних контрактів із заклепками (`.parchment-card`) та червоних сургучевих печаток (`.wax-seal`);
  - збережено підтримку перемикання світлої та темної тем (**«денний пергамент»** та **«нічний дуб»**);
  - реалізовано миттєвий глобальний пошук у `Header` з debounce-фільтрацією (`useDebounce`) одночасно по сувоях завдань та учасниках гільдії.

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
│       ├── 4.6.jpg
│       ├── 5.1.jpg
│       ├── 5.2.jpg
│       ├── 5.3.jpg
│       ├── 5.4.jpg
│       ├── 5.5.jpg
│       ├── 5.6.jpg
│       ├── 5.7.jpg
│       └── 5.8.jpg
├── public/
│   ├── blood-of-dawn.jpg
│   ├── favicon.svg
│   └── icons.svg
├── reports/
│   ├── lab4-report.md
│   └── lab5-report.md
├── server/
│   ├── db.json
│   └── index.js
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Badge.tsx
│   │   │   ├── BrandLogo.tsx
│   │   │   ├── Breadcrumbs.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── ErrorAlert.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Loading.tsx
│   │   │   └── Skeleton.tsx
│   │   ├── layout/
│   │   │   ├── Footer.tsx
│   │   │   ├── Header.tsx
│   │   │   └── Layout.tsx
│   │   └── ProtectedRoute.tsx
│   ├── hooks/
│   │   ├── useDebounce.ts
│   │   └── useTheme.ts
│   ├── pages/
│   │   ├── games/
│   │   │   ├── GameDetailPage.tsx
│   │   │   ├── GameFormPage.tsx
│   │   │   └── GamesListPage.tsx
│   │   ├── logs/
│   │   │   ├── LogDetailPage.tsx
│   │   │   ├── LogFormPage.tsx
│   │   │   └── LogsListPage.tsx
│   │   ├── AboutPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── NotFoundPage.tsx
│   │   ├── PlayersPage.tsx
│   │   ├── ProfilePage.tsx
│   │   ├── PublicGameDetailPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── SettingsPage.tsx
│   │   └── UserPublicProfilePage.tsx
│   ├── services/
│   │   ├── api.ts
│   │   ├── auth.service.ts
│   │   ├── favorites.service.ts
│   │   ├── games.service.ts
│   │   ├── genres.service.ts
│   │   ├── logs.service.ts
│   │   └── users.service.ts
│   ├── stores/
│   │   └── authStore.ts
│   ├── types/
│   │   └── api.types.ts
│   ├── utils/
│   │   └── error.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── index.html
├── package.json
└── vite.config.ts
```

## Скріншоти тестування

1. **Головна сторінка «Дошка оголошень» QuestLog (темна тема «нічний дуб»):**
![Дошка квестів — темна тема](../docs/screenshots/5.1.jpg)

2. **Головна сторінка «Дошка оголошень» QuestLog (світла тема «денний пергамент»):**
![Дошка квестів — світла тема](../docs/screenshots/5.2.jpg)

3. **Живий пошук контрактів у каталозі Steam API на Дошці квестів:**
![Пошук по каталогу Steam](../docs/screenshots/5.3.jpg)

4. **Детальний перегляд сувою квесту (`DARK SOULS III`, `/game/:id`):**
![Деталі сувою](../docs/screenshots/5.4.jpg)

5. **Сторінка спільноти «Гільдія шукачів пригод» (`/players`):**
![Гільдія шукачів пригод](../docs/screenshots/5.5.jpg)

6. **Публічний профіль учасника гільдії (`/users/:id`):**
![Публічний профіль гравця](../docs/screenshots/5.6.jpg)

7. **Особистий профіль героя (`/profile`):**
![Профіль героя](../docs/screenshots/5.7.jpg)

8. **Панель керування адміністратора «Ратуша» (`/dashboard`) для ролі `ADMIN`:**
![Адмін-панель Ратуша](../docs/screenshots/5.8.jpg)

## Висновки

Самооцінка: 5

Обгрунтування: Усі завдання лабораторної роботи виконано в повному обсязі. Розроблено повноцінний клієнт-серверний вебзастосунок **QuestLog** на базі React 19, TypeScript, TanStack Query, Zustand та Express REST API. Реалізовано JWT-аутентифікацію, рольову модель доступу (`USER` / `ADMIN`), повний цикл CRUD-операцій для ігрового журналу та реєстру ігор, глобальний пошук із debounce та інтеграцією зі Steam API, систему вподобань, публічні профілі користувачів, а також середньовічну дизайн-систему з підтримкою світлої та темної тем.