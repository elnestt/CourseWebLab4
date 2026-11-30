import { isAxiosError } from 'axios';
import api from './api';
import type { Game, Genre, PaginatedResponse } from '@/types/api.types';
import type { GameFormData } from '@/schemas/game.schema';

export interface GamesQuery {
  page?: number;
  limit?: number;
  search?: string;
  genreId?: number;
  sortBy?: 'rating' | 'releaseDate' | 'mainStoryHours' | 'title';
  order?: 'asc' | 'desc';
}

export const FALLBACK_GENRES: Genre[] = [
  { id: 1, name: 'Action RPG', slug: 'action-rpg' },
  { id: 2, name: 'Adventure', slug: 'adventure' },
  { id: 3, name: 'FPS / Survival', slug: 'fps-survival' },
  { id: 4, name: 'JRPG', slug: 'jrpg' },
];

let mockGames: Game[] = [
  {
    id: 1,
    title: 'Blood of Dawn',
    slug: 'blood-of-dawn',
    description:
      'СОНЦЕ ЗГАСЛО. ПАНУЄ ТЕМРЯВА. Ласкаво просимо до Драурена — королівства, де сонце більше не сходить через прокляття дракона Нірракса.',
    releaseDate: '2026-01-20',
    developer: 'FairInteractive',
    coverUrl: '/blood-of-dawn.jpg',
    rating: 10.0,
    mainStoryHours: 28,
    completionistHours: 55,
    platforms: ['PC (Unreal Engine 5)'],
    genreId: 1,
    genre: FALLBACK_GENRES[0],
  },
  {
    id: 2,
    title: 'The Witcher 3: Wild Hunt',
    slug: 'the-witcher-3',
    description:
      'Сюжетна рольова гра у відкритому світі темного фентезі про відьмака Ґеральта з Рівії та пошуки Дитяти Призначення.',
    releaseDate: '2015-05-19',
    developer: 'CD Projekt Red',
    coverUrl:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/292030/header.jpg',
    rating: 9.6,
    mainStoryHours: 52,
    completionistHours: 173,
    platforms: ['PC', 'PS5', 'Switch'],
    genreId: 1,
    genre: FALLBACK_GENRES[0],
  },
  {
    id: 3,
    title: 'Outer Wilds',
    slug: 'outer-wilds',
    description:
      'Космічна пригода про дослідження крихітної зоряної системи, що застрягла у 22-хвилинній часовій петлі.',
    releaseDate: '2019-05-28',
    developer: 'Mobius Digital',
    coverUrl:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/753640/header.jpg',
    rating: 9.4,
    mainStoryHours: 17,
    completionistHours: 27,
    platforms: ['PC', 'PS5', 'Steam Deck'],
    genreId: 2,
    genre: FALLBACK_GENRES[1],
  },
  {
    id: 4,
    title: 'S.T.A.L.K.E.R. 2: Heart of Chornobyl',
    slug: 'stalker-2',
    description:
      'Атмосферний шутер від першої особи з елементами виживання та нелінійним сюжетом у Чорнобильській зоні відчуження.',
    releaseDate: '2024-11-20',
    developer: 'GSC Game World',
    coverUrl:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1643320/header.jpg',
    rating: 8.9,
    mainStoryHours: 36,
    completionistHours: 95,
    platforms: ['PC', 'Xbox Series X'],
    genreId: 3,
    genre: FALLBACK_GENRES[2],
  },
  {
    id: 5,
    title: 'Persona 3 Reload',
    slug: 'persona-3-reload',
    description:
      'Стильне переосмислення культової JRPG про таємну Темну Годину, вежу Тартар та силу Персон.',
    releaseDate: '2024-02-02',
    developer: 'P-Studio',
    coverUrl:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2161700/header.jpg',
    rating: 9.1,
    mainStoryHours: 65,
    completionistHours: 105,
    platforms: ['PC', 'PS5', 'Steam Deck'],
    genreId: 4,
    genre: FALLBACK_GENRES[3],
  },
  {
    id: 6,
    title: 'BioShock Infinite',
    slug: 'bioshock-infinite',
    description:
      'Сюжетний екшн у летючому місті Колумбія з розривами простору-часу та несподіваним фіналом.',
    releaseDate: '2013-03-26',
    developer: 'Irrational Games',
    coverUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/8870/header.jpg',
    rating: 9.0,
    mainStoryHours: 12,
    completionistHours: 25,
    platforms: ['PC', 'PS5', 'Switch'],
    genreId: 3,
    genre: FALLBACK_GENRES[2],
  },
];

function queryMock(params: GamesQuery): PaginatedResponse<Game> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 6;
  let list = [...mockGames];
  if (params.genreId) list = list.filter((g) => g.genreId === params.genreId);
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (g) => g.title.toLowerCase().includes(q) || g.developer.toLowerCase().includes(q)
    );
  }
  const sortBy = params.sortBy ?? 'rating';
  const dir = params.order === 'asc' ? 1 : -1;
  list.sort((a, b) =>
    sortBy === 'title' || sortBy === 'releaseDate'
      ? a[sortBy].localeCompare(b[sortBy]) * dir
      : ((a[sortBy] ?? 0) - (b[sortBy] ?? 0)) * dir
  );
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    data: list.slice((page - 1) * limit, page * limit),
    pagination: { page, limit, total, totalPages, hasMore: page < totalPages },
  };
}

export const gamesService = {
  getGenres: async (): Promise<Genre[]> => {
    try {
      const { data } = await api.get<Genre[] | { data: Genre[] }>('/genres');
      return Array.isArray(data) ? data : data.data;
    } catch (e) {
      if (isAxiosError(e) && !e.response) return FALLBACK_GENRES;
      throw e;
    }
  },
  getAll: async (params: GamesQuery = {}): Promise<PaginatedResponse<Game>> => {
    try {
      const { data } = await api.get<PaginatedResponse<Game> | Game[]>('/games', { params });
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
      if (isAxiosError(e) && !e.response) return queryMock(params);
      throw e;
    }
  },
  getById: async (id: number): Promise<Game> => {
    try {
      const { data } = await api.get<Game>(`/games/${id}`);
      return data;
    } catch (e) {
      if (isAxiosError(e) && !e.response) {
        const found = mockGames.find((g) => g.id === id);
        if (found) return found;
      }
      throw e;
    }
  },
  create: async (payload: GameFormData): Promise<Game> => {
    try {
      const { data } = await api.post<Game>('/games', payload);
      return data;
    } catch (e) {
      if (isAxiosError(e) && !e.response) {
        const genre = FALLBACK_GENRES.find((g) => g.id === payload.genreId) ?? FALLBACK_GENRES[0];
        const created: Game = {
          id: Date.now(),
          ...payload,
          slug: payload.title.toLowerCase().replace(/\s+/g, '-'),
          coverUrl: payload.coverUrl || '/blood-of-dawn.jpg',
          genre,
        };
        mockGames = [created, ...mockGames];
        return created;
      }
      throw e;
    }
  },
  update: async (id: number, payload: GameFormData): Promise<Game> => {
    try {
      const { data } = await api.put<Game>(`/games/${id}`, payload);
      return data;
    } catch (e) {
      if (isAxiosError(e) && !e.response) {
        const genre = FALLBACK_GENRES.find((g) => g.id === payload.genreId) ?? FALLBACK_GENRES[0];
        mockGames = mockGames.map((g) =>
          g.id === id ? { ...g, ...payload, coverUrl: payload.coverUrl || g.coverUrl, genre } : g
        );
        return mockGames.find((g) => g.id === id)!;
      }
      throw e;
    }
  },
  remove: async (id: number): Promise<void> => {
    try {
      await api.delete(`/games/${id}`);
    } catch (e) {
      if (isAxiosError(e) && !e.response) {
        mockGames = mockGames.filter((g) => g.id !== id);
        return;
      }
      throw e;
    }
  },
};
