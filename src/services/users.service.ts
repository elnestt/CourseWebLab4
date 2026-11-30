import api from './api';
import type { Game, GameLog, UserRole } from '@/types/api.types';

export interface PublicUserSummary {
  id: number;
  name: string;
  role: UserRole;
  bio: string;
  createdAt?: string;
  stats: {
    favoritesCount: number;
    completedCount: number;
    totalHours: number;
  };
}

export interface PublicUserDetail {
  id: number;
  name: string;
  role: UserRole;
  bio: string;
  createdAt?: string;
  stats: {
    playing: number;
    completed: number;
    totalHours: number;
  };
  favoriteGames: Game[];
  recentLogs: GameLog[];
}

export const usersService = {
  getAll: async (search?: string): Promise<PublicUserSummary[]> => {
    const { data } = await api.get<PublicUserSummary[]>('/users', {
      params: { search: search || undefined },
    });
    return data;
  },

  getById: async (id: number): Promise<PublicUserDetail> => {
    const { data } = await api.get<PublicUserDetail>(`/users/${id}`);
    return data;
  },
};