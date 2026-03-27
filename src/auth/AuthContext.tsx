import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import {
  checkAuth,
  login as loginRequest,
  logout as logoutRequest,
} from "../store/authRequests";
import { UserRole } from "./rbac";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  profilePhotoUrl?: string;
}

interface AuthContextProps {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    email: string,
    password: string,
    rememberMe?: boolean,
    recaptchaToken?: string,
  ) => Promise<{ user: User; success: boolean; message: string }>;
  logout: () => Promise<void>;
  hasRole: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        // ✅ use checkAuth — already exists in your authRequests.ts
        // browser sends httpOnly cookie automatically, server validates it
        const data = await checkAuth();
        // Map _id to id for consistency
        const user = data.user ? { ...data.user, id: data.user._id } : null;
        setUser(user);
      } catch {
        // 401 = not authenticated, perfectly normal
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = useCallback(
    async (
      email: string,
      password: string,
      rememberMe?: boolean,
      recaptchaToken?: string,
    ) => {
      const data = await loginRequest(
        email,
        password,
        rememberMe,
        recaptchaToken,
      );
      // Map _id to id for consistency
      const user = data.user ? { ...data.user, id: data.user._id } : null;
      setUser(user); // server sets httpOnly cookie, we just store the user object

      return { ...data, user }; // Return the data for role checking
    },
    [],
  );

  const logout = useCallback(async () => {
    await logoutRequest(); // tells backend to revoke refresh token in DB
    setUser(null);
  }, []);

  const hasRole = useCallback(
    (roles: UserRole[]) => {
      if (!user) return false;
      return roles.includes(user.role);
    },
    [user],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
