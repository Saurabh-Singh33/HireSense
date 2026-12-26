import { LoaderCircle, RotateCw } from "lucide-react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

function destinationForRole(role) {
  return role === "recruiter" ? "/recruiter/dashboard" : "/candidate/dashboard";
}

export function AuthLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f8f7f3] px-6">
      <div className="flex items-center gap-3 text-sm text-[#77776e]" role="status">
        <LoaderCircle size={19} className="animate-spin text-[#75866a]" />
        Checking your session…
      </div>
    </main>
  );
}

export default function ProtectedRoute({ allowedRoles }) {
  const { user, isLoading, authError, refreshUser } = useAuth();
  const location = useLocation();

  if (isLoading) return <AuthLoading />;
  if (authError && !user) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f8f7f3] px-6">
        <section className="max-w-sm text-center">
          <h1 className="text-xl font-semibold text-[#24251f]">Your workspace could not load</h1>
          <p className="mt-2 text-sm leading-6 text-[#77776e]">{authError}</p>
          <button
            type="button"
            onClick={() => refreshUser().catch(() => {})}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#75866a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#65765a]"
          >
            <RotateCw size={15} /> Try again
          </button>
        </section>
      </main>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={destinationForRole(user.role)} replace />;
  }

  return <Outlet />;
}
