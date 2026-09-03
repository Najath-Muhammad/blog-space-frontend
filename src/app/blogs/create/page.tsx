"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiFetch } from "@/lib/api";

export default function CreateBlog() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title || !content || !imageFile) {
      setError("Please fill out all fields and select an image.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("content", content);
      formData.append("image", imageFile);

      await apiFetch("/blogs", {
        method: "POST",
        body: formData,
      });

      // Redirect back to profile after successful creation
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create blog");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div style={{ maxWidth: "800px", margin: "0 auto", paddingTop: "2rem" }}>
        <div className="card">
          <h1 style={{ marginBottom: "2rem", borderBottom: "1px solid var(--border-color)", paddingBottom: "1rem" }}>Create New Blog</h1>
          
          {error && <div style={{ color: "red", marginBottom: "1rem", padding: "1rem", backgroundColor: "rgba(255,0,0,0.1)", borderRadius: "4px" }}>{error}</div>}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {/* Title */}
            <div>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 600 }}>Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter an engaging title..."
                required
                style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border-color)", borderRadius: "4px", fontSize: "1.1rem" }}
              />
            </div>

            {/* Image Upload */}
            <div>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 600 }}>Cover Image</label>
              <div style={{
                border: "1px dashed var(--border-color)",
                padding: imagePreview ? "0.5rem" : "2rem",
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
                  required
                />
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" style={{ width: "100%", maxHeight: "300px", objectFit: "cover", borderRadius: "4px" }} />
                ) : (
                  <div style={{ color: "var(--text-muted)" }}>
                    <p style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>📁 Click or drag image to upload</p>
                    <p style={{ fontSize: "0.9rem" }}>JPEG, PNG, WEBP (Max 5MB)</p>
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
                placeholder="Write your story here..."
                required
                rows={12}
                style={{ 
                  width: "100%", 
                  padding: "0.75rem", 
                  border: "1px solid var(--border-color)", 
                  borderRadius: "4px", 
                  fontSize: "1rem",
                  fontFamily: "inherit",
                  resize: "vertical" 
                }}
              />
            </div>

            {/* Submit */}
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: "0.75rem 2.5rem",
                  backgroundColor: "var(--text-main)",
                  color: "var(--primary)",
                  border: "none",
                  borderRadius: "4px",
                  fontSize: "1.1rem",
                  cursor: "pointer"
                }}
              >
                {loading ? "Publishing..." : "Publish Blog"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}
