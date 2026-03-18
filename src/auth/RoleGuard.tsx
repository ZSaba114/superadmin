// auth/RoleGuard.tsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import { UserRole } from "@/auth/rbac";
import { useLoading } from "@/contexts/LoadingContext";
import { useEffect } from "react";

interface RoleGuardProps {
  roles: UserRole[];
}

const RoleGuard = ({ roles }: RoleGuardProps) => {
  const { hasRole, isLoading } = useAuth();
  const { setLoading } = useLoading();

  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading, setLoading]);

  if (isLoading) return null; // GlobalLoader will handle the loading state

  // authenticated but wrong role → 403, not back to login
  return hasRole(roles) ? <Outlet /> : <Navigate to="/403" replace />;
};

export default RoleGuard;
