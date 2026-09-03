"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { BlogService } from "@/services/blog.service";
import { FollowService } from "@/services/follow.service";
import { UserService } from "@/services/user.service";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

interface Author {
  id: string;
  name: string;
  profileImage?: string;
}

interface FollowStats {
  followers: number;
  following: number;
}

interface Blog {
  id: string;
  title: string;
  content: string;
  image: string;
  createdAt: string;
}

export default function AuthorProfile() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  
  const [author, setAuthor] = useState<Author | null>(null);
  const [stats, setStats] = useState<FollowStats>({ followers: 0, following: 0 });
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [followError, setFollowError] = useState("");
  const [error, setError] = useState("");

  const authorId = params.id as string;

  useEffect(() => {
    if (user && user.id === authorId) {
      router.push('/profile');
      return;
    }

    const fetchAuthorData = async () => {
      try {
        const [authorData, statsData, blogsData] = await Promise.all([
          UserService.getPublicProfile(authorId),
          FollowService.getFollowStats(authorId),
          BlogService.getBlogsByAuthor(authorId)
        ]);

        setAuthor(authorData);
        setStats(statsData);
        setBlogs(blogsData);

        if (user) {
          const followStatus = await FollowService.checkFollowStatus(authorId);
          setIsFollowing(followStatus.isFollowing);
        }
      } catch (err) {
        setError("Failed to load author profile.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAuthorData();
  }, [authorId, user, router]);

  const handleFollowToggle = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    setFollowLoading(true);
    setFollowError("");
    const wasFollowing = isFollowing;

    // Optimistic Update
    if (wasFollowing) {
      setIsFollowing(false);
      setStats(prev => ({ ...prev, followers: prev.followers - 1 }));
    } else {
      setIsFollowing(true);
      setStats(prev => ({ ...prev, followers: prev.followers + 1 }));
    }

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
      setStats(prev => ({ ...prev, followers: wasFollowing ? prev.followers + 1 : prev.followers - 1 }));
      setFollowError("Unable to follow. Try again.");
      setTimeout(() => setFollowError(""), 3000);
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: "center", padding: "4rem", color: "var(--text-muted)" }}>Loading profile...</div>;
  }

  if (error || !author) {
    return (
      <div style={{ textAlign: "center", padding: "4rem" }}>
        <h2>{error || "Author not found"}</h2>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "3rem", paddingTop: "2rem" }}>
      
      {/* Author Header Card */}
      <div className="card" style={{ display: "flex", alignItems: "center", gap: "2rem", flexWrap: "wrap" }}>
        <div style={{ 
          width: "120px", height: "120px", borderRadius: "50%", 
          backgroundColor: "var(--background)", overflow: "hidden", 
          display: "flex", alignItems: "center", justifyContent: "center",
          border: "1px solid var(--border-color)"
        }}>
          {author.profileImage ? (
            <img src={author.profileImage} alt={author.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <span style={{ fontSize: "3rem", color: "var(--text-muted)" }}>{author.name.charAt(0).toUpperCase()}</span>
          )}
        </div>
        
        <div style={{ flex: 1 }}>
          <h1 style={{ marginBottom: "0.5rem" }}>{author.name}</h1>
          
          {/* Follow Stats */}
          <div style={{ display: "flex", gap: "1.5rem", color: "var(--text-muted)", marginBottom: "1.5rem", fontSize: "1.1rem" }}>
            <span><strong style={{ color: "var(--text-main)" }}>{stats.followers}</strong> Followers</span>
            <span><strong style={{ color: "var(--text-main)" }}>{stats.following}</strong> Following</span>
          </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "0.5rem" }}>
              <button 
                onClick={handleFollowToggle}
                disabled={followLoading}
                style={{
                  padding: "0.5rem 1.5rem",
                  backgroundColor: isFollowing ? "var(--background)" : "var(--text-main)",
                  color: isFollowing ? "var(--text-main)" : "var(--primary)",
                  border: isFollowing ? "1px solid var(--border-color)" : "none",
                  borderRadius: "20px",
                  cursor: followLoading ? "not-allowed" : "pointer",
                  fontWeight: 600,
                  fontSize: "0.95rem",
                  transition: "all 0.2s"
                }}
              >
                {followLoading ? "Loading..." : isFollowing ? "Following" : "Follow"}
              </button>
              {followError && (
                <span style={{ color: "#e11d48", fontSize: "0.85rem", fontWeight: 500 }}>
                  {followError}
                </span>
              )}
            </div>
        </div>
      </div>

      {/* Author's Blogs */}
      <div>
        <h2 style={{ paddingBottom: "1rem", borderBottom: "1px solid var(--border-color)", marginBottom: "2rem" }}>Latest from {author.name}</h2>
        
        {blogs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", color: "var(--text-muted)", border: "1px dashed var(--border-color)", borderRadius: "8px" }}>
            No blogs published yet.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "2rem" }}>
            {blogs.map(blog => (
              <Link href={`/blogs/${blog.id}`} key={blog.id} style={{ textDecoration: "none", color: "inherit" }}>
                <div className="card" style={{ display: "flex", flexDirection: "column", padding: 0, overflow: "hidden", height: "100%", transition: "transform 0.2s" }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}
                >
                  <img src={blog.image} alt={blog.title} style={{ width: "100%", height: "200px", objectFit: "cover" }} />
                  <div style={{ padding: "1.5rem", flex: 1, display: "flex", flexDirection: "column" }}>
                    <h3 style={{ marginBottom: "0.5rem", fontSize: "1.25rem", lineHeight: 1.4 }}>{blog.title}</h3>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "1rem" }}>
                      {new Date(blog.createdAt).toLocaleDateString()}
                    </p>
                    <p style={{ color: "var(--text-main)", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", marginTop: "auto", fontSize: "0.95rem", lineHeight: 1.6 }}>
                      {blog.content}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
