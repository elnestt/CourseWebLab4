import api from './api';

export interface GenreItem {
  id: number;
  name: string;
  slug: string;
}

export const genresService = {
  getAll: async (): Promise<GenreItem[]> => {
    const { data } = await api.get<GenreItem[]>('/genres');
    return data;
  },
};