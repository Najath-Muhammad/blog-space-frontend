"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { z } from "zod";
import { loginSchema } from "@/validators/auth.validator";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const validationResult = loginSchema.safeParse({ email, password });
      if (!validationResult.success) {
        setError(validationResult.error.issues[0].message);
        setLoading(false);
        return;
      }

      const loginResponse = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify(validationResult.data),
      });

      login(loginResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "0 auto", paddingTop: "2rem" }}>
      <div className="card">
        <h1 style={{ marginBottom: "1.5rem" }}>Login</h1>
        {error && <div style={{ color: "red", marginBottom: "1rem" }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem" }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border-color)", borderRadius: "4px" }}
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem" }}>Password</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border-color)", borderRadius: "4px", paddingRight: "2.5rem" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "0.5rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "1.2rem",
                  color: "var(--text-muted)",
                }}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "1rem",
              padding: "0.75rem",
              backgroundColor: "var(--text-main)",
              color: "var(--primary)",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}>
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>
        <p style={{ marginTop: "1rem", textAlign: "center", fontSize: "0.9rem" }}>
          Don't have an account? <Link href="/register" style={{ textDecoration: "underline" }}>Register here</Link>
        </p>
      </div>
    </div>
  );
}
