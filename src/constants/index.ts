export const APP_NAME = import.meta.env.VITE_APP_NAME ?? 'Game Tracker';

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  THEME: 'theme',
} as const;

export const GAME_STATUS_LABELS: Record<string, string> = {
  PLAYING: 'Граю зараз',
  COMPLETED: 'Пройдено',
  BACKLOG: 'У планах',
  DROPPED: 'Кинуто',
  WISHLIST: 'Бажане',
};
