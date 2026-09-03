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
    <div style={{ minHeight: "100vh", backgroundColor: "var(--background)", paddingTop: "3rem", paddingBottom: "6rem" }}>
      <div style={{ maxWidth: "728px", margin: "0 auto", padding: "0 1.5rem" }}>
        
        {/* Navigation Tabs */}
        <div style={{ 
          display: "flex", 
          gap: "2rem", 
          borderBottom: "1px solid var(--border-color)", 
          marginBottom: "2rem" 
        }}>
          <div style={{ 
            paddingBottom: "1rem", 
            borderBottom: "1px solid var(--text-main)", 
            color: "var(--text-main)",
            fontWeight: 400,
            cursor: "pointer"
          }}>
            For you
          </div>
          <div style={{ 
            paddingBottom: "1rem", 
            color: "var(--text-muted)",
            fontWeight: 400,
            cursor: "pointer"
          }}>
            Following
          </div>
        </div>

        {loading ? (
          <div style={{ padding: "4rem 0", color: "var(--text-muted)" }}>
            Loading stories...
          </div>
        ) : blogs.length === 0 ? (
          <div style={{ padding: "4rem 0", color: "var(--text-muted)" }}>
            No stories published yet.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {blogs.map((blog) => {
              const author = typeof blog.author === "object" ? blog.author : { name: "Unknown", profileImage: "" };
              
              return (
                <Link key={blog.id} href={`/blogs/${blog.id}`} style={{ textDecoration: "none", color: "inherit", display: "block" }}>
                  <article style={{ 
                    display: "flex", 
                    justifyContent: "space-between",
                    gap: "2rem",
                    padding: "2rem 0",
                    borderBottom: "1px solid var(--border-color)",
                    cursor: "pointer"
                  }}>
                    {/* Left Content */}
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                      
                      {/* Author Info */}
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                        <div style={{ 
                          width: "24px", height: "24px", 
                          borderRadius: "50%", 
                          backgroundColor: "var(--background)", 
                          overflow: "hidden", 
                          display: "flex", alignItems: "center", justifyContent: "center",
                          border: "1px solid var(--border-color)"
                        }}>
                          {author.profileImage ? (
                            <img src={author.profileImage} alt={author.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--text-muted)" }}>{author.name.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <span style={{ fontSize: "0.85rem", fontWeight: 500, color: "var(--text-main)" }}>
                          {author.name}
                        </span>
                        <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>·</span>
                        <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                          {new Date(blog.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      
                      {/* Title & Subtitle */}
                      <h2 style={{ 
                        fontSize: "1.25rem", 
                        fontWeight: 800, 
                        lineHeight: 1.25,
                        marginBottom: "0.4rem",
                        color: "var(--text-main)",
                        display: "-webkit-box", 
                        WebkitLineClamp: 2, 
                        WebkitBoxOrient: "vertical", 
                        overflow: "hidden"
                      }}>
                        {blog.title}
                      </h2>
                      
                      <p style={{ 
                        color: "var(--text-muted)", 
                        fontSize: "1rem",
                        lineHeight: 1.5,
                        display: "-webkit-box", 
                        WebkitLineClamp: 2, 
                        WebkitBoxOrient: "vertical", 
                        overflow: "hidden",
                        marginBottom: "1rem",
                        fontFamily: "serif"
                      }}>
                        {blog.content}
                      </p>

                      {/* Footer Actions (Static for aesthetic) */}
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "1rem", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                          <span style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                            <span style={{ color: "#FFC017" }}>✦</span> {Math.max(1, Math.ceil(blog.content.length / 500))} min read
                          </span>
                        </div>
                        <div style={{ display: "flex", gap: "1rem", color: "var(--text-muted)" }}>
                          <span style={{ cursor: "pointer" }}>⚲</span> {/* Save icon placeholder */}
                          <span style={{ cursor: "pointer" }}>⋯</span> {/* More icon placeholder */}
                        </div>
                      </div>
                    </div>

                    {/* Right Image */}
                    <div style={{ 
                      width: "150px", 
                      height: "100px",
                      flexShrink: 0,
                      alignSelf: "center",
                      backgroundColor: "var(--border-color)"
                    }}>
                      <img 
                        src={blog.image} 
                        alt={blog.title} 
                        style={{ width: "100%", height: "100%", objectFit: "cover" }} 
                      />
                    </div>
                  </article>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
