import type { AuthResponse, Game, GameFilters, GameInput, Stats, User } from '../types';

const API_URL = '/api';
const TOKEN_KEY = 'token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Please check that it is running.', 0);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token && onUnauthorized) {
      onUnauthorized();
    }
    throw new ApiError(data?.message ?? 'Something went wrong. Please try again.', response.status, data?.errors);
  }

  return data as T;
}

export function registerUser(name: string, email: string, password: string) {
  return request<AuthResponse>('/auth/register', { method: 'POST', body: { name, email, password } });
}

export function loginUser(email: string, password: string) {
  return request<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } });
}

export function getCurrentUser() {
  return request<{ user: User }>('/auth/me');
}

export function getGames(filters: GameFilters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
  }
  return request<Game[]>(`/games?${params.toString()}`);
}

export function createGame(game: GameInput) {
  return request<Game>('/games', { method: 'POST', body: game });
}

export function updateGame(id: string, game: GameInput) {
  return request<Game>(`/games/${id}`, { method: 'PUT', body: game });
}

export function deleteGame(id: string) {
  return request<{ message: string }>(`/games/${id}`, { method: 'DELETE' });
}

export function getStats() {
  return request<Stats>('/stats');
}
