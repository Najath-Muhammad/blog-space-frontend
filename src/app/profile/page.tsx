import ProtectedRoute from "@/components/ProtectedRoute";

export default function Profile() {
  return (
    <ProtectedRoute>
      <div>
        <h1>Profile</h1>
        <p>Profile page structure for Phase 0 (Protected)</p>
      </div>
    </ProtectedRoute>
  );
}
