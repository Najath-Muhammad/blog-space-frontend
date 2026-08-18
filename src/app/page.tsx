"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [health, setHealth] = useState<{ status?: string; message?: string; error?: string } | null>(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/health")
      .then((res) => res.json())
      .then((data) => setHealth(data))
      .catch((error) => setHealth({ error: error.message }));
  }, []);

  return (
    <div>
      <h1>Home Page</h1>
      <p>Welcome to BlogSpace.</p>
      
      <div className="card" style={{ marginTop: "2rem" }}>
        <h2>Backend Status</h2>
        {health ? (
          health.error ? (
            <p style={{ color: "red" }}>Failed to connect to backend: {health.error}</p>
          ) : (
            <div style={{ color: "green" }}>
              <p>Status: {health.status}</p>
              <p>Message: {health.message}</p>
            </div>
          )
        ) : (
          <p>Connecting to backend...</p>
        )}
      </div>
    </div>
  );
}
