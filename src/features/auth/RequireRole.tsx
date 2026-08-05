import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import type { UserRole } from "@/types/domain";

/**
 * Guarda de rota por função. Usado para separar claramente:
 * - Portal Público (sem guarda)
 * - Área do Participante  -> allow: qualquer role autenticado
 * - Painel Operacional     -> allow: staff, admin, super_admin
 * - Painel Administrativo  -> allow: admin, super_admin
 */
export function RequireRole({ allow }: { allow: UserRole[] }) {
  const { session, profile, loading } = useAuth();

  if (loading) return <FullscreenSpinner />;
  if (!session) return <Navigate to="/entrar" replace />;
  if (!profile) return <FullscreenSpinner />;
  if (!allow.includes(profile.role)) return <Navigate to="/" replace />;

  return <Outlet />;
}

function FullscreenSpinner() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-lift-primary border-t-transparent" />
    </div>
  );
}
