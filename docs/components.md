# Документація UI-компонентів та архітектури стану (Лабораторна робота 5)

## 1. Керування станом
- **`useAuthStore` (`src/stores/authStore.ts`):** зберігає `user` та `accessToken` у `localStorage` через Zustand middleware `persist` (ключ `auth-storage`).
- **`useUiStore` (`src/stores/uiStore.ts`):** керує станом адаптивної бічної панелі (`isSidebarOpen` для мобільних екранів, `isSidebarCollapsed` для десктопу).
- **TanStack Query (`src/main.tsx`, `src/services/*.service.ts`):** кешування серверних даних за ключами `['games', { page, search, genreId, sortBy, order }]` та `['logs', { page, search, status, sortBy, order }]`, `keepPreviousData` при пагінації та автоматична інвалідація (`invalidateQueries`) після мутацій.

## 2. Багаторазові компоненти (`src/components/common/`)
| Компонент | Файл | Основні пропси | Призначення |
| :--- | :--- | :--- | :--- |
| `FormField` | `FormField.tsx` | `label`, `error`, `hint`, `children` | Обгортка поля форми з підписом, підказкою та повідомленням про помилку Zod |
| `DataTable` | `DataViews.tsx` | `items`, `columns`, `keyExtractor` | Типізована таблиця (`<T>`) із довільним рендерингом комірок |
| `DataList` | `DataViews.tsx` | `items`, `keyExtractor`, `renderItem` | Компактне спискове відображення сутностей |
| `DataGrid` | `DataViews.tsx` | `items`, `keyExtractor`, `renderItem` | Адаптивна карткова сітка (1 → 2 → 3 колонки) |
| `Pagination` | `Pagination.tsx` | `page`, `totalPages`, `totalItems`, `onPageChange` | Керування сторінками вибірки |
| `ConfirmModal` | `ConfirmModal.tsx` | `isOpen`, `title`, `description`, `onConfirm`, `onCancel` | Модальне підтвердження видалення із підтримкою клавіші `Escape` |
| `Breadcrumbs` | `Breadcrumbs.tsx` | `items: { label, to? }[]` | Навігаційні «хлібні крихти» |
| `ErrorAlert` | `ErrorAlert.tsx` | `title`, `message`, `onRetry` | Відображення помилок API із кнопкою повторного запиту |
| `Skeleton` / `TableSkeleton` / `GridSkeleton` | `Skeleton.tsx` | `rows`, `cards`, `className` | Скелетні індикатори під час завантаження даних |
| `ProtectedRoute` | `ProtectedRoute.tsx` | `children` | Захист приватних маршрутів із перенаправленням на `/login` та збереженням `location.state.from` |