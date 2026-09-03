"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { BlogService } from "@/services/blog.service";
import { FollowService } from "@/services/follow.service";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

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

export default function BlogDetails() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [followError, setFollowError] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const id = params.id as string;
        const data = await BlogService.getBlogById(id);
        setBlog(data);
      } catch (err) {
        setError("Failed to load the blog post.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchBlog();
    }
  }, [params.id]);

  useEffect(() => {
    const checkFollowStatus = async () => {
      if (!user || !blog) return;
      const authorId = typeof blog.author === "object" ? blog.author.id : blog.author;
      if (user.id === authorId) return;

      try {
        const status = await FollowService.checkFollowStatus(authorId);
        setIsFollowing(status.isFollowing);
      } catch (err) {
        console.error("Failed to check follow status", err);
      }
    };

    checkFollowStatus();
  }, [user, blog]);

  const handleFollowToggle = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    
    if (!blog) return;
    const authorId = typeof blog.author === "object" ? blog.author.id : blog.author;

    setFollowLoading(true);
    setFollowError("");
    const wasFollowing = isFollowing;
    
    // Optimistic Update
    setIsFollowing(!wasFollowing);

    try {
      if (wasFollowing) {
        await FollowService.unfollowUser(authorId);
      } else {
        await FollowService.followUser(authorId);
      }
    } catch (err) {
      console.error("Failed to toggle follow status", err);
      // Rollback Optimistic Update
      setIsFollowing(wasFollowing);
      setFollowError("Unable to follow. Try again.");
      setTimeout(() => setFollowError(""), 3000);
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ maxWidth: "800px", margin: "4rem auto", textAlign: "center", color: "var(--text-muted)" }}>
        Loading story...
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div style={{ maxWidth: "800px", margin: "4rem auto", textAlign: "center" }}>
        <h2 style={{ marginBottom: "1rem" }}>{error || "Blog not found"}</h2>
        <button 
          onClick={() => router.push("/")}
          style={{ padding: "0.5rem 1rem", backgroundColor: "var(--background)", border: "1px solid var(--border-color)", cursor: "pointer", borderRadius: "4px" }}
        >
          Go Back Home
        </button>
      </div>
    );
  }

  const author = typeof blog.author === "object" ? blog.author : { id: "", name: "Unknown", profileImage: "" };
  const isAuthor = user && user.id === author.id;

  return (
    <article style={{ maxWidth: "800px", margin: "0 auto", paddingBottom: "4rem" }}>
      {/* Action Bar */}
      {isAuthor && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
          <Link href={`/blogs/${blog.id}/edit`} style={{
            padding: "0.5rem 1.5rem",
            backgroundColor: "var(--background)",
            color: "var(--text-main)",
            border: "1px solid var(--border-color)",
            borderRadius: "4px",
            textDecoration: "none",
            fontWeight: 500,
            fontSize: "0.9rem"
          }}>
            Edit Blog
          </Link>
        </div>
      )}

      {/* Cover Image */}
      <div style={{ width: "100%", height: "400px", marginTop: "2rem", borderRadius: "8px", overflow: "hidden", marginBottom: "2rem" }}>
        <img src={blog.image} alt={blog.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      {/* Header */}
      <h1 style={{ fontSize: "3rem", lineHeight: 1.2, marginBottom: "1.5rem", fontWeight: 800 }}>{blog.title}</h1>
      
      {/* Author Details */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "2.5rem", paddingBottom: "1.5rem", borderBottom: "1px solid var(--border-color)" }}>
        <Link href={`/author/${author.id}`} style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "1rem", color: "inherit" }}>
          <div style={{ 
            width: "50px", height: "50px", borderRadius: "50%", 
            backgroundColor: "var(--background)", overflow: "hidden", 
            display: "flex", alignItems: "center", justifyContent: "center",
            border: "1px solid var(--border-color)"
          }}>
            {author.profileImage ? (
              <img src={author.profileImage} alt={author.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <span style={{ fontSize: "1.5rem", color: "var(--text-muted)" }}>{author.name.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div>
            <p style={{ fontWeight: 600, fontSize: "1.1rem", margin: 0, textDecoration: "underline transparent", transition: "text-decoration 0.2s" }} 
               onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
               onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'underline transparent'}>
              {author.name}
            </p>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", margin: 0 }}>
              Published on {new Date(blog.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </Link>

        {/* Follow Button (only if not author) */}
        {!isAuthor && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.5rem" }}>
            <button 
              onClick={handleFollowToggle}
              disabled={followLoading}
              style={{
                padding: "0.4rem 1.2rem",
                backgroundColor: isFollowing ? "var(--background)" : "var(--text-main)",
                color: isFollowing ? "var(--text-main)" : "var(--primary)",
                border: isFollowing ? "1px solid var(--border-color)" : "none",
                borderRadius: "20px",
                cursor: followLoading ? "not-allowed" : "pointer",
                fontWeight: 600,
                fontSize: "0.85rem",
                transition: "all 0.2s"
              }}
            >
              {followLoading ? "Loading..." : isFollowing ? "Following" : "Follow"}
            </button>
            {followError && (
              <span style={{ color: "#e11d48", fontSize: "0.8rem", fontWeight: 500 }}>
                {followError}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ fontSize: "1.2rem", lineHeight: 1.8, color: "var(--text-main)", whiteSpace: "pre-wrap" }}>
        {blog.content}
      </div>
    </article>
  );
}
