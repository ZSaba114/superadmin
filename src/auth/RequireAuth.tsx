import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useLoading } from "@/contexts/LoadingContext";
import { useEffect } from "react";

const RequireAuth = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { setLoading } = useLoading();
  const location = useLocation();

  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading, setLoading]);

  if (isLoading) return null; // GlobalLoader will handle the loading state

  if (!isAuthenticated) {
    // ✅ save where they were trying to go for redirect after login
    return <Navigate to="/auth/sign-in" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default RequireAuth;
