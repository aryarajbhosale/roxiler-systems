const API_URL = import.meta.env.VITE_API_URL || "/api";

export type Role = "ADMIN" | "USER" | "STORE_OWNER";

export interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  role: Role;
  createdAt?: string;
}

export interface Store {
  id: string;
  name: string;
  email: string;
  address: string;
  ownerId: string;
  averageRating: number;
  ratingCount?: number;
  myRating?: number | null;
  owner?: { id: string; name: string; email: string };
  ownerAverageRating?: number;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: { field: string; message: string }[];
}

function getToken(): string | null {
  return localStorage.getItem("storesphere_token");
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    const err = data as ApiError;
    throw new Error(err.message || "Request failed");
  }

  return data as T;
}

export const authApi = {
  login: (email: string, password: string) =>
    api<{ success: boolean; data: { user: User; token: string } }>(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) }
    ),
  register: (body: {
    name: string;
    email: string;
    password: string;
    address: string;
  }) =>
    api<{ success: boolean; data: { user: User; token: string } }>(
      "/auth/register",
      { method: "POST", body: JSON.stringify(body) }
    ),
  me: () => api<{ success: boolean; data: User }>("/auth/me"),
  changePassword: (currentPassword: string, newPassword: string) =>
    api<{ success: boolean; message: string }>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  logout: () => api<{ success: boolean }>("/auth/logout", { method: "POST" }),
};

export const dashboardApi = {
  stats: () =>
    api<{
      success: boolean;
      data: { usersCount: number; storesCount: number; ratingsCount: number };
    }>("/dashboard"),
};

export const usersApi = {
  list: (params: Record<string, string>) => {
    const q = new URLSearchParams(params).toString();
    return api<{
      success: boolean;
      data: User[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>(`/users?${q}`);
  },
  create: (body: Record<string, unknown>) =>
    api<{ success: boolean; data: User }>("/users", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export const storesApi = {
  list: (params: Record<string, string>) => {
    const q = new URLSearchParams(params).toString();
    return api<{
      success: boolean;
      data: Store[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>(`/stores?${q}`);
  },
  create: (body: Record<string, unknown>) =>
    api<{ success: boolean; data: Store }>("/stores", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  public: (params: Record<string, string>) => {
    const q = new URLSearchParams(params).toString();
    return api<{ success: boolean; data: Store[] }>(`/stores/public?${q}`);
  },
  ownerDashboard: () =>
    api<{
      success: boolean;
      data: {
        store: Store | null;
        averageRating: number;
        ratingCount: number;
        ratings: {
          id: string;
          rating: number;
          createdAt: string;
          user: { id: string; name: string; email: string };
        }[];
      };
    }>("/stores/owner/dashboard"),
};

export const ratingsApi = {
  submit: (storeId: string, rating: number) =>
    api<{ success: boolean }>(`/ratings/${storeId}`, {
      method: "POST",
      body: JSON.stringify({ rating }),
    }),
  update: (storeId: string, rating: number) =>
    api<{ success: boolean }>(`/ratings/${storeId}`, {
      method: "PATCH",
      body: JSON.stringify({ rating }),
    }),
};
