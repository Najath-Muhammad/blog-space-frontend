"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function EditBlog() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [existingImage, setExistingImage] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const id = params.id as string;
        const data = await apiFetch(`/blogs/${id}`);
        
        // Authorization check
        const authorId = typeof data.author === "object" ? data.author.id : data.author;
        if (!user || authorId !== user.id) {
          router.push("/");
          return;
        }

        setTitle(data.title);
        setContent(data.content);
        setExistingImage(data.image);
      } catch (err) {
        setError("Failed to load the blog post.");
      } finally {
        setLoading(false);
      }
    };

    if (params.id && user) {
      fetchBlog();
    }
  }, [params.id, user, router]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title || !content) {
      setError("Title and content are required.");
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("content", content);
      if (imageFile) {
        formData.append("image", imageFile);
      }

      await apiFetch(`/blogs/${params.id}`, {
        method: "PATCH",
        body: formData,
      });

      router.push(`/blogs/${params.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update blog");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiFetch(`/blogs/${params.id}`, {
        method: "DELETE",
      });
      router.refresh();
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete blog");
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: "center", padding: "4rem" }}>Loading...</div>;
  }

  return (
    <ProtectedRoute>
      <div style={{ maxWidth: "800px", margin: "0 auto", paddingTop: "2rem", paddingBottom: "4rem", position: "relative" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", borderBottom: "1px solid var(--border-color)", paddingBottom: "1rem" }}>
          <h1 style={{ margin: 0 }}>Edit Blog</h1>
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: "transparent",
              color: "#e11d48", // Rose red
              border: "1px solid #e11d48",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: 500
            }}
          >
            Delete Blog
          </button>
        </div>

        {error && <div style={{ color: "red", marginBottom: "1rem", padding: "1rem", backgroundColor: "rgba(255,0,0,0.1)", borderRadius: "4px" }}>{error}</div>}

        <form onSubmit={handleUpdate} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Title */}
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 600 }}>Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border-color)", borderRadius: "4px", fontSize: "1.1rem", backgroundColor: "var(--surface)", color: "var(--text-main)" }}
            />
          </div>

          {/* Image Upload */}
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 600 }}>Cover Image</label>
            <div style={{
              border: "1px dashed var(--border-color)",
              padding: (imagePreview || existingImage) ? "0.5rem" : "2rem",
              textAlign: "center",
              borderRadius: "4px",
              position: "relative",
              cursor: "pointer",
              backgroundColor: "var(--background)"
            }}>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                style={{
                  position: "absolute",
                  top: 0, left: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer"
                }}
              />
              {(imagePreview || existingImage) ? (
                <div style={{ position: "relative" }}>
                  <img src={imagePreview || existingImage || ""} alt="Preview" style={{ width: "100%", maxHeight: "300px", objectFit: "cover", borderRadius: "4px" }} />
                  <div style={{ position: "absolute", bottom: "1rem", right: "1rem", backgroundColor: "rgba(0,0,0,0.7)", color: "white", padding: "0.5rem 1rem", borderRadius: "4px", fontSize: "0.85rem" }}>
                    Change Image
                  </div>
                </div>
              ) : (
                <div style={{ color: "var(--text-muted)" }}>
                  <p style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>📁 Click or drag new image to upload</p>
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 600 }}>Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={16}
              style={{ 
                width: "100%", 
                padding: "0.75rem", 
                border: "1px solid var(--border-color)", 
                borderRadius: "4px", 
                fontSize: "1rem",
                fontFamily: "inherit",
                resize: "vertical",
                backgroundColor: "var(--surface)", 
                color: "var(--text-main)"
              }}
            />
          </div>

          {/* Submit */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: "0.75rem 2.5rem",
                backgroundColor: "var(--text-main)",
                color: "var(--primary)",
                border: "none",
                borderRadius: "4px",
                fontSize: "1.1rem",
                cursor: "pointer",
                fontWeight: 600
              }}
            >
              {saving ? "Saving Changes..." : "Update Blog"}
            </button>
          </div>
        </form>

        {/* Beautiful Delete Modal */}
        {showDeleteModal && (
          <div style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 1000
          }}>
            <div style={{
              backgroundColor: "var(--surface)",
              padding: "2.5rem",
              borderRadius: "12px",
              maxWidth: "400px",
              width: "90%",
              boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
              textAlign: "center"
            }}>
              <div style={{ 
                width: "60px", height: "60px", borderRadius: "50%", 
                backgroundColor: "rgba(225, 29, 72, 0.1)", 
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 1.5rem"
              }}>
                <span style={{ fontSize: "24px", color: "#e11d48" }}>⚠️</span>
              </div>
              <h2 style={{ marginBottom: "1rem", fontSize: "1.5rem" }}>Delete this blog?</h2>
              <p style={{ color: "var(--text-muted)", marginBottom: "2rem", lineHeight: 1.5 }}>
                Are you sure you want to delete <strong>"{title}"</strong>? This action cannot be undone and will permanently remove it from the platform.
              </p>
              
              <div style={{ display: "flex", gap: "1rem" }}>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                  style={{
                    flex: 1, padding: "0.75rem",
                    backgroundColor: "transparent",
                    border: "1px solid var(--border-color)",
                    color: "var(--text-main)",
                    borderRadius: "6px", cursor: "pointer", fontWeight: 600
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  style={{
                    flex: 1, padding: "0.75rem",
                    backgroundColor: "#e11d48",
                    border: "none",
                    color: "white",
                    borderRadius: "6px", cursor: "pointer", fontWeight: 600
                  }}
                >
                  {deleting ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </ProtectedRoute>
  );
}
