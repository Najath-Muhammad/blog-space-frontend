"use client";

import { useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import EditProfileModal from "@/components/EditProfileModal";
import Link from "next/link";
import { useEffect } from "react";

interface Blog {
  id: string;
  title: string;
  content: string;
  image: string;
  createdAt: string;
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loadingBlogs, setLoadingBlogs] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const data = await apiFetch('/blogs/me');
        setBlogs(data);
      } catch (error) {
        console.error("Failed to fetch blogs:", error);
      } finally {
        setLoadingBlogs(false);
      }
    };
    if (user) {
      fetchBlogs();
    }
  }, [user]);

  const handleUpdateProfile = async (formData: FormData) => {
    try {
      const updatedUser = await apiFetch('/users/profile', {
        method: 'PATCH',
        body: formData,
      });
      updateUser(updatedUser);
    } catch (error) {
      console.error("Failed to update profile", error);
      alert("Failed to update profile");
    }
  };

  if (!user) return null; // ProtectedRoute will handle redirect

  return (
    <ProtectedRoute>
      <div style={{ display: "flex", flexDirection: "column", gap: "2rem", paddingTop: "2rem" }}>
        
        {/* Profile Section */}
        <div className="card" style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
          <div style={{ 
            width: "120px", height: "120px", borderRadius: "50%", 
            backgroundColor: "var(--background)", overflow: "hidden", 
            display: "flex", alignItems: "center", justifyContent: "center",
            border: "1px solid var(--border-color)"
          }}>
            {user.profileImage ? (
              <img src={user.profileImage} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <span style={{ fontSize: "3rem", color: "var(--text-muted)" }}>{user.name.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ marginBottom: "0.5rem" }}>{user.name}</h1>
            <p style={{ color: "var(--text-muted)", marginBottom: "1rem" }}>{user.email}</p>
            <button 
              onClick={() => setIsEditing(true)}
              style={{
                padding: "0.5rem 1.5rem",
                backgroundColor: "var(--text-main)",
                color: "var(--primary)",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              Edit Profile
            </button>
          </div>
        </div>

        {/* Blogs Section */}
        <div>
          <h2 style={{ paddingBottom: "1rem", borderBottom: "1px solid var(--border-color)", marginBottom: "2rem" }}>My Blogs</h2>
          
          {/* Blogs List */}
          {loadingBlogs ? (
            <div style={{ textAlign: "center", padding: "2rem" }}>Loading blogs...</div>
          ) : blogs.length === 0 ? (
            /* Empty State */
            <div style={{ 
              textAlign: "center", padding: "4rem 2rem", 
              border: "1px dashed var(--border-color)", borderRadius: "8px",
              display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem"
            }}>
              <p style={{ color: "var(--text-muted)", fontSize: "1.2rem" }}>No blogs yet.</p>
              <Link href="/blogs/create" style={{
                  padding: "0.75rem 2rem",
                  backgroundColor: "var(--text-main)",
                  color: "var(--primary)",
                  border: "none",
                  borderRadius: "4px",
                  textDecoration: "none",
                  display: "inline-block"
                }}>
                Create Blog
              </Link>
            </div>
          ) : (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "2rem", marginBottom: "2rem" }}>
                {blogs.map(blog => (
                  <div key={blog.id} className="card" style={{ display: "flex", flexDirection: "column", padding: 0, overflow: "hidden" }}>
                    <img src={blog.image} alt={blog.title} style={{ width: "100%", height: "200px", objectFit: "cover" }} />
                    <div style={{ padding: "1.5rem" }}>
                      <h3 style={{ marginBottom: "0.5rem" }}>{blog.title}</h3>
                      <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "1rem" }}>
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </p>
                      <p style={{ color: "var(--text-main)", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", marginBottom: "1.5rem", flex: 1 }}>
                        {blog.content}
                      </p>
                      
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: "1rem", borderTop: "1px solid var(--border-color)" }}>
                        <Link href={`/blogs/${blog.id}`} style={{ color: "var(--primary)", textDecoration: "none", fontWeight: 500, fontSize: "0.9rem" }}>
                          Read Post
                        </Link>
                        <Link href={`/blogs/${blog.id}/edit`} style={{ 
                          color: "var(--text-main)", 
                          textDecoration: "none", 
                          fontWeight: 500, 
                          fontSize: "0.9rem",
                          padding: "0.3rem 0.8rem",
                          border: "1px solid var(--border-color)",
                          borderRadius: "4px",
                          backgroundColor: "var(--background)"
                        }}>
                          Edit
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ textAlign: "center" }}>
                <Link href="/blogs/create" style={{
                    padding: "0.75rem 2rem",
                    backgroundColor: "var(--text-main)",
                    color: "var(--primary)",
                    border: "none",
                    borderRadius: "4px",
                    textDecoration: "none",
                    display: "inline-block"
                  }}>
                  Create Another Blog
                </Link>
              </div>
            </div>
          )}
        </div>

      </div>

      {isEditing && (
        <EditProfileModal 
          initialName={user.name} 
          onClose={() => setIsEditing(false)} 
          onSubmit={handleUpdateProfile} 
        />
      )}
    </ProtectedRoute>
  );
}
