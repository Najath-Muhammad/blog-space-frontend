import { apiFetch } from "@/lib/api";

export const AuthService = {
  login: async (data: Record<string, string>) => {
    return apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  register: async (data: Record<string, string>) => {
    return apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  logout: async () => {
    return apiFetch("/auth/logout", { method: "POST" });
  },

  getMe: async () => {
    return apiFetch("/auth/me");
  },
};
