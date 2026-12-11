import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { useSession } from "../lib/auth-client";
import type { UserRole } from "../types/auth";

interface ProtectedRouteProps {
  roles?: UserRole[];
  redirectTo?: string;
}

export const ProtectedRoute = ({ roles, redirectTo = "/" }: ProtectedRouteProps) => {
  const { data: session, isPending, refetch } = useSession();
  const location = useLocation();

  // Revalida la sesion contra el servidor al cambiar de ruta protegida:
  // si la sesion fue revocada en DB (o desde otro dispositivo), expulsa al usuario al navegar.
  useEffect(() => {
    void refetch();
  }, [location.pathname, refetch]);

  if (isPending) {
    return (
      <div
        role="status"
        className="flex min-h-40 items-center justify-center rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm"
      >
        Verificando sesión...
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles && !roles.includes(session.user.role as UserRole)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
};
