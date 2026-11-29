import api from './api';
import type { Game, PaginatedResponse } from '@/types/api.types';

export interface GetGamesParams {
  page?: number;
  limit?: number;
  search?: string;
  genreId?: number;
}

export async function getGames(params?: GetGamesParams): Promise<PaginatedResponse<Game>> {
  const response = await api.get<PaginatedResponse<Game>>('/games', { params });
  return response.data;
}

export async function getGameById(id: number): Promise<Game> {
  const response = await api.get<Game>(`/games/${id}`);
  return response.data;
}
