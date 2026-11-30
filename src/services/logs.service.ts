import { isAxiosError } from 'axios';
import api from './api';
import type { GameLog, GameStatus, PaginatedResponse } from '@/types/api.types';
import type { GameLogFormData } from '@/schemas/log.schema';
import { gamesService } from './games.service';

export interface LogsQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: GameStatus;
  sortBy?: 'updatedAt' | 'hoursPlayed' | 'rating';
  order?: 'asc' | 'desc';
}

let mockLogs: GameLog[] = [
  {
    id: 101,
    userId: 1,
    gameId: 1,
    status: 'COMPLETED',
    rating: 10,
    hoursPlayed: 42,
    platform: 'PC (RTX 4070)',
    notes: 'Переміг дракона Нірракса та відкрив таємницю Минулого Обраного.',
    updatedAt: '2026-11-25T18:30:00.000Z',
    game: {
      id: 1,
      title: 'Blood of Dawn',
      coverUrl: '/blood-of-dawn.jpg',
      developer: 'FairInteractive',
      rating: 10,
      genre: { id: 1, name: 'Action RPG', slug: 'action-rpg' },
    },
  },
  {
    id: 102,
    userId: 1,
    gameId: 5,
    status: 'PLAYING',
    rating: 9.2,
    hoursPlayed: 34,
    platform: 'Steam Deck OLED',
    notes: 'Прокачую соціальні зв’язки та досліджую верхні поверхи Тартару.',
    updatedAt: '2026-11-28T21:15:00.000Z',
    game: {
      id: 5,
      title: 'Persona 3 Reload',
      coverUrl:
        'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2161700/header.jpg',
      developer: 'P-Studio',
      rating: 9.1,
      genre: { id: 4, name: 'JRPG', slug: 'jrpg' },
    },
  },
];

export const logsService = {
  getAll: async (params: LogsQuery = {}): Promise<PaginatedResponse<GameLog>> => {
    try {
      const { data } = await api.get<PaginatedResponse<GameLog> | GameLog[]>('/logs', { params });
      return Array.isArray(data)
        ? {
            data,
            pagination: {
              page: 1,
              limit: data.length,
              total: data.length,
              totalPages: 1,
              hasMore: false,
            },
          }
        : data;
    } catch (e) {
      if (isAxiosError(e) && !e.response) {
        const page = params.page ?? 1;
        const limit = params.limit ?? 6;
        let list = [...mockLogs];
        if (params.status) list = list.filter((l) => l.status === params.status);
        if (params.search) {
          const q = params.search.toLowerCase();
          list = list.filter(
            (l) => l.game?.title.toLowerCase().includes(q) || l.platform.toLowerCase().includes(q)
          );
        }
        const sortBy = params.sortBy ?? 'updatedAt';
        const dir = params.order === 'asc' ? 1 : -1;
        list.sort((a, b) =>
          sortBy === 'updatedAt'
            ? a.updatedAt.localeCompare(b.updatedAt) * dir
            : ((a[sortBy] ?? 0) - (b[sortBy] ?? 0)) * dir
        );
        const total = list.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        return {
          data: list.slice((page - 1) * limit, page * limit),
          pagination: { page, limit, total, totalPages, hasMore: page < totalPages },
        };
      }
      throw e;
    }
  },
  getById: async (id: number): Promise<GameLog> => {
    try {
      const { data } = await api.get<GameLog>(`/logs/${id}`);
      return data;
    } catch (e) {
      if (isAxiosError(e) && !e.response) {
        const found = mockLogs.find((l) => l.id === id);
        if (found) return found;
      }
      throw e;
    }
  },
  create: async (payload: GameLogFormData): Promise<GameLog> => {
    try {
      const { data } = await api.post<GameLog>('/logs', payload);
      return data;
    } catch (e) {
      if (isAxiosError(e) && !e.response) {
        const game = await gamesService.getById(payload.gameId).catch(() => undefined);
        const created: GameLog = {
          id: Date.now(),
          userId: 1,
          ...payload,
          rating: payload.rating ?? null,
          notes: payload.notes ?? null,
          updatedAt: new Date().toISOString(),
          game: game
            ? {
                id: game.id,
                title: game.title,
                coverUrl: game.coverUrl,
                developer: game.developer,
                rating: game.rating,
                genre: game.genre,
              }
            : undefined,
        };
        mockLogs = [created, ...mockLogs];
        return created;
      }
      throw e;
    }
  },
  update: async (id: number, payload: GameLogFormData): Promise<GameLog> => {
    try {
      const { data } = await api.put<GameLog>(`/logs/${id}`, payload);
      return data;
    } catch (e) {
      if (isAxiosError(e) && !e.response) {
        mockLogs = mockLogs.map((l) =>
          l.id === id
            ? {
                ...l,
                ...payload,
                rating: payload.rating ?? null,
                notes: payload.notes ?? null,
                updatedAt: new Date().toISOString(),
              }
            : l
        );
        return mockLogs.find((l) => l.id === id)!;
      }
      throw e;
    }
  },
  remove: async (id: number): Promise<void> => {
    try {
      await api.delete(`/logs/${id}`);
    } catch (e) {
      if (isAxiosError(e) && !e.response) {
        mockLogs = mockLogs.filter((l) => l.id !== id);
        return;
      }
      throw e;
    }
  },
};
