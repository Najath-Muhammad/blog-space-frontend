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
    <div style={{ minHeight: "100vh", backgroundColor: "var(--background)", paddingBottom: "6rem" }}>
      {/* Hero Section */}
      <section style={{
        padding: "6rem 2rem 4rem",
        textAlign: "center",
        background: "linear-gradient(135deg, rgba(var(--primary-rgb), 0.05) 0%, rgba(var(--primary-rgb), 0.15) 100%)",
        borderBottom: "1px solid var(--border-color)",
        marginBottom: "4rem"
      }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <h1 style={{ 
            fontSize: "clamp(2.5rem, 5vw, 4rem)", 
            fontWeight: 800, 
            letterSpacing: "-0.03em",
            marginBottom: "1.5rem",
            background: "linear-gradient(90deg, var(--text-main) 0%, var(--primary) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent"
          }}>
            Discover Brilliant Stories
          </h1>
          <p style={{ 
            fontSize: "1.25rem", 
            color: "var(--text-muted)", 
            lineHeight: 1.6,
            maxWidth: "600px",
            margin: "0 auto"
          }}>
            Explore the latest insights, ideas, and perspectives from our growing community of writers and creators.
          </p>
        </div>
      </section>

      <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "0 2rem" }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "4rem 0" }}>
            <div style={{ 
              width: "40px", height: "40px", 
              border: "3px solid var(--border-color)", 
              borderTopColor: "var(--primary)", 
              borderRadius: "50%", 
              animation: "spin 1s linear infinite" 
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        ) : blogs.length === 0 ? (
          <div style={{ 
            textAlign: "center", padding: "6rem 2rem", 
            backgroundColor: "var(--surface)", borderRadius: "16px",
            border: "1px dashed var(--border-color)"
          }}>
            <span style={{ fontSize: "3rem", display: "block", marginBottom: "1rem" }}>✍️</span>
            <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>No stories published yet</h3>
            <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>Be the first to share your thoughts with the world.</p>
            <Link href="/blogs/create" style={{
              padding: "0.75rem 2rem", backgroundColor: "var(--primary)", color: "white",
              borderRadius: "30px", textDecoration: "none", fontWeight: 600,
              boxShadow: "0 4px 14px 0 rgba(var(--primary-rgb), 0.39)"
            }}>
              Start Writing
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "3rem" }}>
            {blogs.map((blog, index) => {
              const author = typeof blog.author === "object" ? blog.author : { name: "Unknown", profileImage: "" };
              // Make the very first blog a large featured card
              const isFeatured = index === 0;

              return (
                <Link key={blog.id} href={`/blogs/${blog.id}`} style={{ textDecoration: "none", color: "inherit", display: "block" }}>
                  <article 
                    style={{ 
                      display: "flex", 
                      flexDirection: isFeatured ? "column" : "row",
                      gap: "2rem",
                      padding: isFeatured ? "0" : "1.5rem",
                      backgroundColor: isFeatured ? "transparent" : "var(--surface)",
                      borderRadius: "16px",
                      border: isFeatured ? "none" : "1px solid var(--border-color)",
                      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                      cursor: "pointer",
                      boxShadow: isFeatured ? "none" : "0 4px 20px rgba(0,0,0,0.03)",
                      overflow: "hidden"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-4px)";
                      if (!isFeatured) e.currentTarget.style.boxShadow = "0 12px 30px rgba(0,0,0,0.08)";
                      const img = e.currentTarget.querySelector('.blog-img') as HTMLElement;
                      if(img) img.style.transform = "scale(1.03)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      if (!isFeatured) e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.03)";
                      const img = e.currentTarget.querySelector('.blog-img') as HTMLElement;
                      if(img) img.style.transform = "scale(1)";
                    }}
                  >
                    {/* Image Container */}
                    <div style={{ 
                      width: isFeatured ? "100%" : "35%", 
                      height: isFeatured ? "450px" : "220px",
                      minWidth: isFeatured ? "auto" : "280px",
                      borderRadius: isFeatured ? "20px" : "12px", 
                      overflow: "hidden",
                      position: "relative"
                    }}>
                      <img 
                        className="blog-img"
                        src={blog.image} 
                        alt={blog.title} 
                        style={{ 
                          width: "100%", height: "100%", 
                          objectFit: "cover",
                          transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)"
                        }} 
                      />
                      {isFeatured && (
                        <div style={{
                          position: "absolute", top: "1.5rem", left: "1.5rem",
                          backgroundColor: "rgba(255,255,255,0.9)", color: "#000",
                          padding: "0.4rem 1rem", borderRadius: "30px",
                          fontSize: "0.8rem", fontWeight: 700, letterSpacing: "1px",
                          textTransform: "uppercase", backdropFilter: "blur(4px)"
                        }}>
                          Featured
                        </div>
                      )}
                    </div>
                    
                    {/* Content Container */}
                    <div style={{ 
                      flex: 1, 
                      display: "flex", 
                      flexDirection: "column", 
                      justifyContent: "center",
                      padding: isFeatured ? "1rem 0" : "0"
                    }}>
                      <h2 style={{ 
                        fontSize: isFeatured ? "2.5rem" : "1.5rem", 
                        fontWeight: 800, 
                        lineHeight: 1.2,
                        marginBottom: "1rem",
                        color: "var(--text-main)"
                      }}>
                        {blog.title}
                      </h2>
                      
                      <p style={{ 
                        color: "var(--text-muted)", 
                        fontSize: isFeatured ? "1.1rem" : "1rem",
                        lineHeight: 1.6,
                        display: "-webkit-box", 
                        WebkitLineClamp: isFeatured ? 3 : 2, 
                        WebkitBoxOrient: "vertical", 
                        overflow: "hidden",
                        marginBottom: "2rem",
                        flex: 1
                      }}>
                        {blog.content}
                      </p>

                      <div style={{ 
                        display: "flex", 
                        alignItems: "center", 
                        gap: "1rem", 
                        marginTop: "auto"
                      }}>
                        <div style={{ 
                          width: "44px", height: "44px", 
                          borderRadius: "50%", 
                          backgroundColor: "var(--background)", 
                          overflow: "hidden", 
                          display: "flex", alignItems: "center", justifyContent: "center",
                          border: "2px solid var(--border-color)",
                          boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
                        }}>
                          {author.profileImage ? (
                            <img src={author.profileImage} alt={author.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <span style={{ fontSize: "1.2rem", fontWeight: 600, color: "var(--text-muted)" }}>{author.name.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: "0.95rem", margin: "0 0 0.2rem 0", color: "var(--text-main)" }}>
                            {author.name}
                          </p>
                          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            {new Date(blog.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                            <span>•</span>
                            <span>{Math.max(1, Math.ceil(blog.content.length / 500))} min read</span>
                          </p>
                        </div>
                      </div>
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
