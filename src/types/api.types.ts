export type UserRole = 'USER' | 'MODERATOR' | 'ADMIN';
export type GameStatus = 'PLAYING' | 'COMPLETED' | 'BACKLOG' | 'DROPPED' | 'WISHLIST';

export interface User {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  bio?: string;
  createdAt?: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  tokens: { accessToken: string; refreshToken: string };
}

export interface Genre {
  id: number;
  name: string;
  slug: string;
  _count?: { games: number };
}

export interface GameReview {
  id: number;
  author: string;
  rating: number;
  status: GameStatus;
  text: string;
  createdAt: string;
  comment?: string;
  hasSpoilers?: boolean;
  user?: Pick<User, 'id' | 'name'>;
}

export interface Game {
  id: number;
  title: string;
  slug: string;
  description: string;
  releaseDate: string;
  developer: string;
  publisher?: string;
  coverUrl: string;
  rating?: number;
  averageRating?: number;
  createdAt?: string;
  updatedAt?: string;
  mainStoryHours: number;
  completionistHours?: number;
  platforms?: string[];
  genreId: number;
  genre: Genre;
  reviews?: GameReview[];
  _count?: { logs: number; reviews: number };
}

export interface GameLog {
  id: number;
  userId: number;
  gameId: number;
  status: GameStatus;
  rating?: number | null;
  hoursPlayed: number;
  platform: string;
  notes?: string | null;
  updatedAt: string;
  game?: Pick<Game, 'id' | 'title' | 'coverUrl' | 'developer' | 'rating' | 'genre'>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiError {
  error: string;
  details?: Record<string, string[]>;
}