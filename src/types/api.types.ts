export type UserRole = 'USER' | 'MODERATOR' | 'ADMIN';

export type GameStatus = 'PLAYING' | 'COMPLETED' | 'BACKLOG' | 'DROPPED' | 'WISHLIST';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Genre {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
}

export interface GameReview {
  id: number;
  author: string;
  rating: number;
  status: GameStatus;
  text: string;
  createdAt: string;
}

export interface Game {
  id: number;
  title: string;
  slug: string;
  description?: string | null;
  developer?: string | null;
  publisher?: string | null;
  releaseDate?: string | null;
  coverUrl?: string | null;
  averageRating: number;
  mainStoryHours?: number;
  completionistHours?: number;
  platforms?: string[];
  reviews?: GameReview[];
  genreId: number;
  genre?: Genre;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}

export interface ApiError {
  error: string;
  details?: Record<string, string[]>;
}
