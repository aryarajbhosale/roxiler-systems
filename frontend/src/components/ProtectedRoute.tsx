import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="space-y-4 w-full max-w-md">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    const redirect =
      user.role === "ADMIN"
        ? "/admin"
        : user.role === "STORE_OWNER"
          ? "/owner"
          : "/stores";
    return <Navigate to={redirect} replace />;
  }

  return <Outlet />;
}
