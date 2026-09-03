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
              <Link href="/blogs/create">Create Blog</Link>
              <Link href="/profile">Profile</Link>
              <button 
                onClick={logout} 
                style={{ 
                  background: "transparent", 
                  border: "none", 
                  cursor: "pointer", 
                  padding: "0.5rem 1rem", 
                  fontSize: "1rem" 
                }}>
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
