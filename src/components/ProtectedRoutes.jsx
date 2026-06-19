import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, role }) {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}