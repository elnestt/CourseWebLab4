import { isAxiosError } from 'axios';
import api from './api';
import type { Game } from '@/types/api.types';

const STORAGE_KEY = 'favorite-game-ids';

function readLocalIds(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as number[]) : [1];
  } catch {
    return [1];
  }
}

function writeLocalIds(ids: number[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

export const favoritesService = {
  getAll: async (): Promise<{ favoriteIds: number[]; games: Game[] }> => {
    try {
      const { data } = await api.get<{ favoriteIds: number[]; games: Game[] }>('/favorites');
      return data;
    } catch (e) {
      if (isAxiosError(e) && !e.response) {
        return { favoriteIds: readLocalIds(), games: [] };
      }
      throw e;
    }
  },

  toggle: async (gameId: number): Promise<{ isFavorite: boolean; favoriteIds: number[] }> => {
    try {
      const { data } = await api.post<{ isFavorite: boolean; favoriteIds: number[] }>(
        `/favorites/${gameId}`
      );
      return data;
    } catch (e) {
      if (isAxiosError(e) && !e.response) {
        const current = readLocalIds();
        const exists = current.includes(gameId);
        const next = exists ? current.filter((id) => id !== gameId) : [...current, gameId];
        writeLocalIds(next);
        return { isFavorite: !exists, favoriteIds: next };
      }
      throw e;
    }
  },
};