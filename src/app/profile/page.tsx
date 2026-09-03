"use client";

import { useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { BlogService } from "@/services/blog.service";
import { FollowService } from "@/services/follow.service";
import { UserService } from "@/services/user.service";
import EditProfileModal from "@/components/EditProfileModal";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

interface Blog {
  id: string;
  title: string;
  content: string;
  image: string;
  createdAt: string;
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [stats, setStats] = useState({ followers: 0, following: 0 });
  const [loadingBlogs, setLoadingBlogs] = useState(true);
  const [deleteBlogId, setDeleteBlogId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      try {
        const [blogsData, statsData] = await Promise.all([
          BlogService.getMyBlogs(),
          FollowService.getFollowStats(user.id)
        ]);
        setBlogs(blogsData);
        setStats(statsData);
      } catch (error) {
        console.error("Failed to fetch profile data:", error);
      } finally {
        setLoadingBlogs(false);
      }
    };
    fetchData();
  }, [user]);

  const handleUpdateProfile = async (formData: FormData) => {
    try {
      const updatedUser = await UserService.updateProfile(formData);
      updateUser(updatedUser);
    } catch (error) {
      console.error("Failed to update profile", error);
      alert("Failed to update profile");
    }
  };

  const handleDelete = async () => {
    if (!deleteBlogId) return;
    setDeleting(true);
    try {
      await BlogService.deleteBlog(deleteBlogId);
      setBlogs(blogs.filter(b => b.id !== deleteBlogId));
      setDeleteBlogId(null);
    } catch (err) {
      console.error("Failed to delete blog:", err);
    } finally {
      setDeleting(false);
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
            
            {/* Follow Stats */}
            <div style={{ display: "flex", gap: "1.5rem", color: "var(--text-muted)", marginBottom: "1.5rem", fontSize: "1.05rem" }}>
              <span><strong style={{ color: "var(--text-main)" }}>{stats.followers}</strong> Followers</span>
              <span><strong style={{ color: "var(--text-main)" }}>{stats.following}</strong> Following</span>
            </div>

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
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <button 
                            onClick={() => setDeleteBlogId(blog.id)}
                            style={{ 
                              color: "#e11d48", 
                              textDecoration: "none", 
                              fontWeight: 500, 
                              fontSize: "0.9rem",
                              padding: "0.3rem 0.8rem",
                              border: "1px solid #e11d48",
                              borderRadius: "4px",
                              backgroundColor: "transparent",
                              cursor: "pointer"
                            }}>
                            Delete
                          </button>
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

      {/* Beautiful Delete Modal */}
      {deleteBlogId && (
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
              Are you sure you want to delete this blog? This action cannot be undone and will permanently remove it from the platform.
            </p>
            
            <div style={{ display: "flex", gap: "1rem" }}>
              <button
                type="button"
                onClick={() => setDeleteBlogId(null)}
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
    </ProtectedRoute>
  );
}
