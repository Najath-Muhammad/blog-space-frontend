"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { z } from "zod";
import { registerSchema } from "@/validators/auth.validator";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Validate inputs
      const validationResult = registerSchema.safeParse({ name, email, password, confirmPassword });
      if (!validationResult.success) {
        setError(validationResult.error.issues[0].message);
        setLoading(false);
        return;
      }

      // Register (Don't send confirmPassword to backend)
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name: validationResult.data.name, email: validationResult.data.email, password: validationResult.data.password }),
      });

      // Auto login after register
      const loginResponse = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: validationResult.data.email, password: validationResult.data.password }),
      });
      
      login(loginResponse);
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "0 auto", paddingTop: "2rem" }}>
      <div className="card">
        <h1 style={{ marginBottom: "1.5rem" }}>Register</h1>
        {error && <div style={{ color: "red", marginBottom: "1rem" }}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem" }}>Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
              style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border-color)", borderRadius: "4px" }}
            />
          </div>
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
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem" }}>Confirm Password</label>
            <div style={{ position: "relative" }}>
              <input 
                type={showConfirmPassword ? "text" : "password"} 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                required 
                style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border-color)", borderRadius: "4px", paddingRight: "2.5rem" }}
              />
              <button 
                type="button" 
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
                {showConfirmPassword ? "🙈" : "👁️"}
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
            {loading ? "Registering..." : "Create Account"}
          </button>
        </form>
        <p style={{ marginTop: "1rem", textAlign: "center", fontSize: "0.9rem" }}>
          Already have an account? <Link href="/login" style={{ textDecoration: "underline" }}>Log in here</Link>
        </p>
      </div>
    </div>
  );
}
