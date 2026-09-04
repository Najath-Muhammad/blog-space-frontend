"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // Load theme on mount
  useEffect(() => {
    const saved = localStorage.getItem("theme") as "light" | "dark" | null;
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getLinkStyle = (path: string) => {
    const isActive = pathname === path;
    return {
      textDecoration: "none",
      fontWeight: isActive ? 700 : 500,
      color: isActive ? "var(--text-main)" : "var(--text-muted)",
      borderBottom: isActive ? "2px solid var(--text-main)" : "2px solid transparent",
      paddingBottom: "4px",
      transition: "all 0.2s ease"
    };
  };

  return (
    <nav className="navbar" style={{ padding: "1rem 0", position: "relative", borderBottom: "1px solid var(--border-color)", backgroundColor: "var(--background)", zIndex: 50 }}>
      <div className="container" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link href="/" className="navbar-brand" style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "1.5rem", fontWeight: 800, textDecoration: "none", color: "var(--text-main)", letterSpacing: "-0.02em" }}>
          <img src="/logo.png" alt="BlogSpace Logo" style={{ width: "32px", height: "32px", borderRadius: "8px" }} />
          BlogSpace
        </Link>
        <div className="navbar-links" style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          <Link href="/" style={getLinkStyle("/")}>Home</Link>
          
          {user ? (
            <>
              <Link href="/blogs/create" style={{
                backgroundColor: "var(--accent)",
                color: "var(--primary)",
                padding: "0.5rem 1.25rem",
                borderRadius: "20px",
                fontWeight: 600,
                fontSize: "0.95rem",
                textDecoration: "none",
                transition: "opacity 0.2s"
              }}>
                Create Blog
              </Link>
              
              {/* Profile Dropdown */}
              <div ref={dropdownRef} style={{ position: "relative" }}>
                <button 
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  style={{
                    background: "none",
                    border: "2px solid transparent",
                    padding: 0,
                    cursor: "pointer",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "42px",
                    height: "42px",
                    overflow: "hidden",
                    backgroundColor: "var(--surface)",
                    borderColor: dropdownOpen ? "var(--accent)" : "var(--border-color)",
                    transition: "border-color 0.2s"
                  }}
                >
                  {user.profileImage ? (
                    <img src={user.profileImage} alt={user.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <span style={{ fontWeight: 600, fontSize: "1.2rem", color: "var(--text-main)" }}>
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </button>

                {dropdownOpen && (
                  <div style={{
                    position: "absolute",
                    top: "calc(100% + 0.75rem)",
                    right: 0,
                    backgroundColor: "var(--surface)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "12px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
                    minWidth: "220px",
                    display: "flex",
                    flexDirection: "column",
                    zIndex: 1000,
                    overflow: "hidden"
                  }}>
                    <div style={{ padding: "1.25rem 1rem", borderBottom: "1px solid var(--border-color)", backgroundColor: "var(--background)" }}>
                      <p style={{ margin: "0 0 0.25rem 0", fontWeight: 700, color: "var(--text-main)", fontSize: "1.05rem" }}>{user.name}</p>
                      <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</p>
                    </div>
                    
                    <div style={{ display: "flex", flexDirection: "column", padding: "0.5rem 0" }}>
                      <Link href="/profile" onClick={() => setDropdownOpen(false)} style={{ padding: "0.75rem 1.25rem", textDecoration: "none", color: "var(--text-main)", fontWeight: 500, fontSize: "0.95rem" }}>
                        My Profile
                      </Link>
                      <button 
                        onClick={(_e) => { 
                          toggleTheme(); 
                        }}
                        style={{ 
                          width: "100%", background: "none", border: "none", padding: "0.75rem 1.25rem", 
                          cursor: "pointer", textAlign: "left", fontSize: "0.95rem",
                          color: "var(--text-main)", fontWeight: 500, display: "flex", justifyContent: "space-between", alignItems: "center"
                        }}
                      >
                        Dark Theme
                        <span style={{ fontSize: "1.1rem" }}>
                          {theme === 'dark' ? '🌒' : '☀️'}
                        </span>
                      </button>
                    </div>
                    
                    <div style={{ borderTop: "1px solid var(--border-color)", padding: "0.5rem 0" }}>
                      <button 
                        onClick={() => { setDropdownOpen(false); logout(); }}
                        style={{ 
                          width: "100%", background: "none", border: "none", padding: "0.75rem 1.25rem", 
                          cursor: "pointer", textAlign: "left", fontSize: "0.95rem",
                          color: "#e11d48", fontWeight: 600
                        }}
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" style={getLinkStyle("/login")}>Log in</Link>
              <Link href="/register" style={{
                backgroundColor: "var(--text-main)",
                color: "var(--primary)",
                padding: "0.5rem 1.25rem",
                borderRadius: "20px",
                fontWeight: 600,
                fontSize: "0.95rem",
                textDecoration: "none"
              }}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
