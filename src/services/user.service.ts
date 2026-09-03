import { apiFetch } from "@/lib/api";

export const UserService = {
  getPublicProfile: async (userId: string) => {
    return apiFetch(`/users/${userId}/public`);
  },

  updateProfile: async (formData: FormData) => {
    return apiFetch("/users/profile", {
      method: "PUT",
      body: formData,
    });
  },
};
