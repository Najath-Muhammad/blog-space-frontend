"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

interface Author {
  id: string;
  name: string;
  profileImage?: string;
}

interface Blog {
  id: string;
  title: string;
  content: string;
  image: string;
  author: Author | string;
  createdAt: string;
}

export default function Home() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const data = await apiFetch("/blogs");
        setBlogs(data);
      } catch (error) {
        console.error("Failed to fetch blogs:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", paddingTop: "2rem", paddingBottom: "4rem" }}>
      <h1 style={{ marginBottom: "2rem", fontSize: "2.5rem", fontWeight: 700, color: "var(--text-main)" }}>
        Recent Blogs
      </h1>

      {loading ? (
        <div style={{ textAlign: "center", padding: "4rem 0", color: "var(--text-muted)" }}>
          Loading stories...
        </div>
      ) : blogs.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem 0", color: "var(--text-muted)" }}>
          No blogs have been published yet. Check back soon!
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
          {blogs.map((blog) => {
            const author = typeof blog.author === "object" ? blog.author : { name: "Unknown", profileImage: "" };
            
            return (
              <Link key={blog.id} href={`/blogs/${blog.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                <div 
                  className="card" 
                  style={{ 
                    display: "flex", 
                    flexDirection: "column", 
                    padding: 0, 
                    overflow: "hidden",
                    transition: "transform 0.2s ease",
                    cursor: "pointer"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = "translateY(-4px)"}
                  onMouseLeave={(e) => e.currentTarget.style.transform = "translateY(0)"}
                >
                  <img src={blog.image} alt={blog.title} style={{ width: "100%", height: "280px", objectFit: "cover" }} />
                  
                  <div style={{ padding: "1.5rem 2rem" }}>
                    <h2 style={{ fontSize: "1.8rem", marginBottom: "1rem", lineHeight: 1.2 }}>{blog.title}</h2>
                    
                    <p style={{ 
                      color: "var(--text-muted)", 
                      display: "-webkit-box", 
                      WebkitLineClamp: 3, 
                      WebkitBoxOrient: "vertical", 
                      overflow: "hidden",
                      marginBottom: "1.5rem",
                      lineHeight: 1.6
                    }}>
                      {blog.content}
                    </p>

                    <div style={{ display: "flex", alignItems: "center", gap: "1rem", borderTop: "1px solid var(--border-color)", paddingTop: "1rem" }}>
                      <div style={{ 
                        width: "40px", height: "40px", borderRadius: "50%", 
                        backgroundColor: "var(--background)", overflow: "hidden", 
                        display: "flex", alignItems: "center", justifyContent: "center",
                        border: "1px solid var(--border-color)"
                      }}>
                        {author.profileImage ? (
                          <img src={author.profileImage} alt={author.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <span style={{ fontSize: "1.2rem", color: "var(--text-muted)" }}>{author.name.charAt(0).toUpperCase()}</span>
                        )}
                      </div>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: "0.95rem", margin: 0 }}>{author.name}</p>
                        <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>
                          {new Date(blog.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
