import type { GENRES, PLATFORMS, STATUSES } from './constants';

export type Status = (typeof STATUSES)[number];
export type Genre = (typeof GENRES)[number];
export type Platform = (typeof PLATFORMS)[number];

export interface User {
  id: string;
  name: string;
  email: string;
}


export interface Game {
  _id: string;
  title: string;
  coverUrl: string;
  genre: Genre;
  platform: Platform;
  releaseYear: number;
  status: Status;
  rating: number | null;
  createdAt: string;
}


export interface GameInput {
  title: string;
  coverUrl: string;
  genre: string;
  platform: string;
  releaseYear: number | string;
  status: string;
  rating: number | null;
}


export interface GameFilters {
  search: string;
  genre: string;
  platform: string;
  status: string;
  sort: string;
}

export interface CountItem {
  name: string;
  count: number;
}

export interface Stats {
  totalGames: number;
  byStatus: Record<Status, number>;
  ratedCount: number;
  averageRating: number | null;
  favoriteGenre: string | null;
  byGenre: CountItem[];
  byPlatform: CountItem[];
  topRated: Game[];
  recentlyAdded: Game[];
}

export interface AuthResponse {
  token: string;
  user: User;
}
