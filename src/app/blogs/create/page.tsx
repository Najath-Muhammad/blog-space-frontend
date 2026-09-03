import ProtectedRoute from "@/components/ProtectedRoute";

export default function CreateBlog() {
  return (
    <ProtectedRoute>
      <div>
        <h1>Create Blog</h1>
        <p>Create blog page structure for Phase 0 (Protected)</p>
      </div>
    </ProtectedRoute>
  );
}
