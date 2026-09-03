import { apiFetch } from "@/lib/api";

export const BlogService = {
  getBlogs: async () => {
    return apiFetch("/blogs");
  },

  getFollowingBlogs: async () => {
    return apiFetch("/blogs/following");
  },

  getBlogById: async (id: string) => {
    return apiFetch(`/blogs/${id}`);
  },

  getMyBlogs: async () => {
    return apiFetch("/blogs/me");
  },

  getBlogsByAuthor: async (authorId: string) => {
    return apiFetch(`/blogs/author/${authorId}`);
  },

  createBlog: async (formData: FormData) => {
    return apiFetch("/blogs", {
      method: "POST",
      body: formData,
    });
  },

  updateBlog: async (id: string, formData: FormData) => {
    return apiFetch(`/blogs/${id}`, {
      method: "PATCH",
      body: formData,
    });
  },

  deleteBlog: async (id: string) => {
    return apiFetch(`/blogs/${id}`, {
      method: "DELETE",
    });
  },
};
