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
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Validate inputs
      const validatedData = registerSchema.parse({ name, email, password });

      // Register
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(validatedData),
      });

      // Auto login after register
      const loginResponse = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: validatedData.email, password: validatedData.password }),
      });
      
      login(loginResponse);
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0].message);
      } else {
        setError(err.message || "Registration failed");
      }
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
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border-color)", borderRadius: "4px" }}
            />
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
