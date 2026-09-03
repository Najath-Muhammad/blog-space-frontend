"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BlogService } from "@/services/blog.service";
import { useAuth } from "@/context/AuthContext";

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
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'for-you' | 'following'>('for-you');

  const fetchBlogs = async (tab: 'for-you' | 'following') => {
    setLoading(true);
    setError(null);
    try {
      const data = tab === 'following' ? await BlogService.getFollowingBlogs() : await BlogService.getBlogs();
      setBlogs(data);
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
      setError("Failed to load blogs. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'following' && !user) {
      setBlogs([]);
      setLoading(false);
      return;
    }
    fetchBlogs(activeTab);
  }, [activeTab, user]);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--background)", paddingBottom: "6rem" }}>
      
      {/* Hero Section */}
      <section style={{ 
        backgroundColor: "var(--surface)", 
        borderBottom: "1px solid var(--border-color)",
        padding: "4rem 1.5rem"
      }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", textAlign: "left" }}>
          <h1 style={{ 
            fontSize: "clamp(2rem, 5vw, 3rem)", 
            fontWeight: 800, 
            color: "var(--text-main)", 
            marginBottom: "1rem",
            letterSpacing: "-0.02em"
          }}>
            Discover something worth reading.
          </h1>
          <p style={{ 
            fontSize: "clamp(1.1rem, 2vw, 1.25rem)", 
            color: "var(--text-muted)", 
            marginBottom: "2rem",
            maxWidth: "600px",
            lineHeight: 1.6
          }}>
            Explore stories, ideas and experiences shared by the BlogSpace community.
          </p>
          {user && (
            <Link href="/blogs/create" style={{
              display: "inline-block",
              backgroundColor: "var(--accent)",
              color: "var(--primary)",
              padding: "0.75rem 1.5rem",
              borderRadius: "6px",
              fontWeight: 600,
              fontSize: "1rem",
              textDecoration: "none",
              transition: "opacity 0.2s"
            }}>
              + Create Blog
            </Link>
          )}
        </div>
      </section>

      {/* Main Content */}
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "3rem 1.5rem" }}>
        
        <div style={{ display: "flex", gap: "2rem", marginBottom: "2rem", borderBottom: "1px solid var(--border-color)" }}>
          <button 
            onClick={() => setActiveTab('for-you')}
            style={{ 
              background: "none", border: "none", 
              paddingBottom: "0.75rem", cursor: "pointer",
              fontSize: "1.1rem", fontWeight: activeTab === 'for-you' ? 700 : 500,
              color: activeTab === 'for-you' ? "var(--text-main)" : "var(--text-muted)",
              borderBottom: activeTab === 'for-you' ? "2px solid var(--text-main)" : "2px solid transparent",
              transition: "all 0.2s"
            }}>
            For You
          </button>
          <button 
            onClick={() => setActiveTab('following')}
            style={{ 
              background: "none", border: "none", 
              paddingBottom: "0.75rem", cursor: "pointer",
              fontSize: "1.1rem", fontWeight: activeTab === 'following' ? 700 : 500,
              color: activeTab === 'following' ? "var(--text-main)" : "var(--text-muted)",
              borderBottom: activeTab === 'following' ? "2px solid var(--text-main)" : "2px solid transparent",
              transition: "all 0.2s"
            }}>
            Following
          </button>
        </div>

        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {[1, 2, 3].map(n => (
              <div key={n} style={{ 
                display: "flex", 
                flexDirection: "row", 
                gap: "2rem", 
                backgroundColor: "var(--surface)", 
                padding: "1.5rem",
                borderRadius: "12px",
                border: "1px solid var(--border-color)",
                flexWrap: "wrap"
              }}>
                <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div style={{ width: "150px", height: "20px", backgroundColor: "var(--border-color)", borderRadius: "4px", animation: "pulse 1.5s infinite" }} />
                  <div style={{ width: "80%", height: "30px", backgroundColor: "var(--border-color)", borderRadius: "4px", animation: "pulse 1.5s infinite" }} />
                  <div style={{ width: "100%", height: "60px", backgroundColor: "var(--border-color)", borderRadius: "4px", animation: "pulse 1.5s infinite" }} />
                </div>
                <div style={{ width: "200px", height: "140px", backgroundColor: "var(--border-color)", borderRadius: "8px", animation: "pulse 1.5s infinite" }} />
              </div>
            ))}
          </div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: "4rem 2rem", backgroundColor: "var(--surface)", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
            <p style={{ color: "#e11d48", fontSize: "1.1rem", marginBottom: "1.5rem" }}>{error}</p>
            <button onClick={() => fetchBlogs(activeTab)} style={{
              padding: "0.5rem 1.5rem",
              backgroundColor: "transparent",
              color: "var(--text-main)",
              border: "1px solid var(--border-color)",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: 500
            }}>
              Try Again
            </button>
          </div>
        ) : activeTab === 'following' && !user ? (
          <div style={{ 
            textAlign: "center", padding: "5rem 2rem", 
            backgroundColor: "var(--surface)",
            border: "1px solid var(--border-color)", 
            borderRadius: "12px",
            display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem"
          }}>
            <h3 style={{ fontSize: "1.5rem", color: "var(--text-main)" }}>Personalize your feed</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "1.1rem", marginBottom: "1rem", maxWidth: "400px", lineHeight: 1.5 }}>
              Log in to see stories from the authors you follow.
            </p>
            <Link href="/login" style={{
                padding: "0.75rem 2rem",
                backgroundColor: "var(--text-main)",
                color: "var(--primary)",
                border: "none",
                borderRadius: "6px",
                textDecoration: "none",
                fontWeight: 600,
                display: "inline-block"
              }}>
              Log In
            </Link>
          </div>
        ) : blogs.length === 0 ? (
          <div style={{ 
            textAlign: "center", padding: "5rem 2rem", 
            backgroundColor: "var(--surface)",
            border: "1px dashed var(--border-color)", 
            borderRadius: "12px",
            display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem"
          }}>
            <h3 style={{ fontSize: "1.5rem", color: "var(--text-main)" }}>{activeTab === 'following' ? "Your feed is quiet" : "No stories yet"}</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "1.1rem", marginBottom: "1rem" }}>
              {activeTab === 'following' 
                ? "You aren't following anyone yet, or they haven't published any blogs." 
                : "Be the first person to share something with the BlogSpace community."}
            </p>
            <Link href={activeTab === 'following' ? "/" : "/blogs/create"} 
              onClick={(e) => {
                if (activeTab === 'following') {
                  e.preventDefault();
                  setActiveTab('for-you');
                }
              }}
              style={{
                padding: "0.75rem 2rem",
                backgroundColor: "var(--accent)",
                color: "var(--primary)",
                border: "none",
                borderRadius: "6px",
                textDecoration: "none",
                fontWeight: 600,
                display: "inline-block"
              }}>
              {activeTab === 'following' ? "Discover Authors" : "Create Your First Blog"}
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {blogs.map((blog) => {
              const author = typeof blog.author === "object" ? blog.author : { name: "Unknown", profileImage: "" };
              
              return (
                <Link key={blog.id} href={`/blogs/${blog.id}`} style={{ textDecoration: "none", color: "inherit", display: "block" }}>
                  <article style={{ 
                    display: "flex", 
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: "2rem",
                    padding: "1.5rem",
                    backgroundColor: "var(--surface)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "12px",
                    cursor: "pointer",
                    transition: "box-shadow 0.2s, transform 0.2s"
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.boxShadow = "0 10px 30px rgba(0,0,0,0.05)";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.boxShadow = "none";
                    e.currentTarget.style.transform = "none";
                  }}
                  >
                    {/* Left Content */}
                    <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                      
                      {/* Meta: Author & Date */}
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                        <div style={{ 
                          width: "28px", height: "28px", 
                          borderRadius: "50%", 
                          backgroundColor: "var(--background)", 
                          overflow: "hidden", 
                          display: "flex", alignItems: "center", justifyContent: "center",
                          border: "1px solid var(--border-color)"
                        }}>
                          {author.profileImage ? (
                            <img src={author.profileImage} alt={author.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)" }}>{author.name.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <span style={{ fontSize: "0.9rem", fontWeight: 500, color: "var(--text-main)" }}>
                          {author.name}
                        </span>
                        <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>·</span>
                        <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                          {new Date(blog.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                      
                      {/* Title */}
                      <h2 style={{ 
                        fontSize: "1.5rem", 
                        fontWeight: 800, 
                        lineHeight: 1.3,
                        marginBottom: "0.5rem",
                        color: "var(--text-main)",
                        display: "-webkit-box", 
                        WebkitLineClamp: 2, 
                        WebkitBoxOrient: "vertical", 
                        overflow: "hidden"
                      }}>
                        {blog.title}
                      </h2>
                      
                      {/* Preview Content */}
                      <p style={{ 
                        color: "var(--text-muted)", 
                        fontSize: "1.05rem",
                        lineHeight: 1.6,
                        display: "-webkit-box", 
                        WebkitLineClamp: 2, 
                        WebkitBoxOrient: "vertical", 
                        overflow: "hidden",
                        marginBottom: "1.25rem",
                      }}>
                        {blog.content}
                      </p>

                      {/* Read Article CTA */}
                      <div style={{ marginTop: "auto" }}>
                        <span style={{ 
                          color: "var(--accent)", 
                          fontSize: "0.95rem", 
                          fontWeight: 600,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.25rem"
                        }}>
                          Read article <span style={{ fontSize: "1.1rem" }}>→</span>
                        </span>
                      </div>
                    </div>

                    {/* Right Image */}
                    <div className="blog-card-image-wrapper" style={{ 
                      width: "100%",
                      maxWidth: "280px", 
                      height: "180px",
                      flexShrink: 0,
                      alignSelf: "center",
                      backgroundColor: "var(--border-color)",
                      borderRadius: "8px",
                      overflow: "hidden"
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
      
      {/* Global CSS for animations & media queries */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @media (max-width: 640px) {
          .blog-card-image-wrapper {
            max-width: 100% !important;
            height: 220px !important;
          }
        }
      `}} />
    </div>
  );
}
