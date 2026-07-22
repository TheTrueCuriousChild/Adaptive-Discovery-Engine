import type { Collection, Content, Review, User } from "../types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const TOKEN_KEY = "ade_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || "Request failed");
  }
  return payload;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ user: User; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    }),
  register: (name: string, username: string, email: string, password: string) =>
    request<{ user: User; token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, username, email, password })
    }),
  me: () => request<{ user: User }>("/auth/me"),
  home: () =>
    request<{ forYou: Content[]; trending: Content[]; newDrops: Content[]; pulse: Review[] }>("/discovery/home"),
  search: (params: URLSearchParams) => request<{ items: Content[]; hasMore: boolean; total: number }>(`/content?${params}`),
  interact: (id: string, status: string, rating?: string, review?: string) =>
    request(`/content/${id}/interactions`, {
      method: "POST",
      body: JSON.stringify({ status, rating, review })
    }),
  collections: (mine = false) => request<{ items: Collection[] }>(`/collections?mine=${mine}`),
  createCollection: (name: string, description: string, mood: string) =>
    request<{ collection: Collection }>("/collections", {
      method: "POST",
      body: JSON.stringify({ name, description, mood, isPublic: true })
    }),
  addToCollection: (collectionId: string, contentId: string) =>
    request<{ collection: Collection }>(`/collections/${collectionId}/items`, {
      method: "POST",
      body: JSON.stringify({ contentId })
    }),
  searchUsers: (q: string) => request<{ users: User[] }>(`/users/search?q=${encodeURIComponent(q)}`),
  follow: (userId: string) => request(`/social/follow/${userId}`, { method: "POST" })
};
