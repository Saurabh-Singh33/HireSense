import { Navigate, Outlet } from "react-router-dom";
import { AuthLoading } from "./ProtectedRoute.jsx";
import { useAuth } from "../hooks/useAuth.js";

export default function PublicRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <AuthLoading />;
  if (user) {
    return <Navigate to={user.role === "recruiter" ? "/recruiter/dashboard" : "/candidate/dashboard"} replace />;
  }
  return <Outlet />;
}
