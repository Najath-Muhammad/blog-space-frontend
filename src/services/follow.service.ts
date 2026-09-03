import { apiFetch } from "@/lib/api";

export const FollowService = {
  followUser: async (userId: string) => {
    return apiFetch(`/users/${userId}/follow`, { method: "POST" });
  },

  unfollowUser: async (userId: string) => {
    return apiFetch(`/users/${userId}/follow`, { method: "DELETE" });
  },

  checkFollowStatus: async (userId: string) => {
    return apiFetch(`/users/${userId}/follow-status`);
  },

  getFollowStats: async (userId: string) => {
    return apiFetch(`/users/${userId}/follow-stats`);
  },
};
