"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="container">
        <Link href="/" className="navbar-brand">
          BlogSpace
        </Link>
        <div className="navbar-links" style={{ display: "flex", alignItems: "center" }}>
          <Link href="/">Home</Link>
          
          {user ? (
            <>
              <Link href="/blogs/create" style={{
                backgroundColor: "var(--accent)",
                color: "var(--primary)",
                padding: "0.5rem 1.2rem",
                borderRadius: "6px",
                fontWeight: 500,
                transition: "opacity 0.2s"
              }}>
                Create Blog
              </Link>
              <Link href="/profile">Profile</Link>
              <button 
                onClick={logout} 
                style={{ 
                  background: "transparent", 
                  border: "none", 
                  cursor: "pointer", 
                  padding: "0.5rem 1rem", 
                  fontSize: "1rem",
                  color: "var(--text-muted)",
                  fontWeight: 500,
                  transition: "color 0.2s"
                }}
                onMouseOver={(e) => e.currentTarget.style.color = "var(--text-main)"}
                onMouseOut={(e) => e.currentTarget.style.color = "var(--text-muted)"}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
