"use client";

import { useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import EditProfileModal from "@/components/EditProfileModal";
import Link from "next/link";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const handleUpdateProfile = async (formData: FormData) => {
    try {
      const updatedUser = await apiFetch('/users/profile', {
        method: 'PATCH',
        body: formData,
        // Don't set Content-Type header when sending FormData, browser sets it automatically with boundary
        headers: {
          // Remove default application/json header
          'Content-Type': undefined as any
        }
      });
      updateUser(updatedUser);
    } catch (error) {
      console.error("Failed to update profile", error);
      alert("Failed to update profile");
    }
  };

  if (!user) return null; // ProtectedRoute will handle redirect

  return (
    <ProtectedRoute>
      <div style={{ display: "flex", flexDirection: "column", gap: "2rem", paddingTop: "2rem" }}>
        
        {/* Profile Section */}
        <div className="card" style={{ display: "flex", alignItems: "center", gap: "2rem" }}>
          <div style={{ 
            width: "120px", height: "120px", borderRadius: "50%", 
            backgroundColor: "var(--background)", overflow: "hidden", 
            display: "flex", alignItems: "center", justifyContent: "center",
            border: "1px solid var(--border-color)"
          }}>
            {user.profileImage ? (
              <img src={user.profileImage} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <span style={{ fontSize: "3rem", color: "var(--text-muted)" }}>{user.name.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ marginBottom: "0.5rem" }}>{user.name}</h1>
            <p style={{ color: "var(--text-muted)", marginBottom: "1rem" }}>{user.email}</p>
            <button 
              onClick={() => setIsEditing(true)}
              style={{
                padding: "0.5rem 1.5rem",
                backgroundColor: "var(--text-main)",
                color: "var(--primary)",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              Edit Profile
            </button>
          </div>
        </div>

        {/* Blogs Section */}
        <div>
          <h2 style={{ paddingBottom: "1rem", borderBottom: "1px solid var(--border-color)", marginBottom: "2rem" }}>My Blogs</h2>
          
          {/* Empty State */}
          <div style={{ 
            textAlign: "center", padding: "4rem 2rem", 
            border: "1px dashed var(--border-color)", borderRadius: "8px",
            display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem"
          }}>
            <p style={{ color: "var(--text-muted)", fontSize: "1.2rem" }}>No blogs yet.</p>
            <Link href="/blogs/create" style={{
                padding: "0.75rem 2rem",
                backgroundColor: "var(--text-main)",
                color: "var(--primary)",
                border: "none",
                borderRadius: "4px",
                textDecoration: "none",
                display: "inline-block"
              }}>
              Create Blog
            </Link>
          </div>
        </div>

      </div>

      {isEditing && (
        <EditProfileModal 
          initialName={user.name} 
          onClose={() => setIsEditing(false)} 
          onSubmit={handleUpdateProfile} 
        />
      )}
    </ProtectedRoute>
  );
}
