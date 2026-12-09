/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from "react";
import { http, getToken, clearTokens } from "@/services/api";
import { logout as apiLogout } from "@/services/auth.service";
import { startSessionKeeper } from "@/services/sessionKeeper";
import {
  SESSION_EXPIRED_EVENT,
  toAppErrorDetails,
  type AppErrorDetails,
} from "@/lib/appError";

export type AuthUserDirectorate = {
  id: number;
  nome: string;
  slug: string;
};

type User = {
  name: string;
  email: string;
  role: string;
  permissions: string[];
  memberId: number | null;
  emProjetos: boolean;
  diretorias: AuthUserDirectorate[];
};

export type AuthError = {
  kind: "network" | "server";
  details: AppErrorDetails;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  emProjetos: boolean;
  canAccessProjetos: boolean;
  permissions: string[];
  hasPermission: (permission: string) => boolean;
  sessionExpired: AppErrorDetails | null;
  authError: AuthError | null;
  clearSessionExpired: () => void;
  fetchUser: () => Promise<boolean>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState<AppErrorDetails | null>(null);
  const [authError, setAuthError] = useState<AuthError | null>(null);

  const fetchUser = useCallback(async (): Promise<boolean> => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return false;
    }

    setLoading(true);
    try {
      const res = await http.get<User>("/users/me");
      setUser(res.data);
      setSessionExpired(null);
      setAuthError(null);
      return true;
    } catch (error) {
      const details = toAppErrorDetails(
        error,
        "Não foi possível carregar sua sessão."
      );

      if (details.status === 401) {
        clearTokens();
        setUser(null);
        setAuthError(null);
        setSessionExpired(details);
      } else if (!details.status || details.status >= 500) {
        // Falha de conexão ou do servidor não encerra a sessão.
        setAuthError({
          kind: details.status ? "server" : "network",
          details,
        });
      } else {
        clearTokens();
        setUser(null);
      }
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSessionExpired = useCallback(() => {
    setSessionExpired(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      setUser(null);
      setSessionExpired(null);
      setAuthError(null);
    }
  }, []);

  const permissions = useMemo(
    () => user?.permissions ?? [],
    [user?.permissions]
  );
  const isLoggedIn = !!user;
  const isAdmin = user?.role === "ADMIN";
  const emProjetos = user?.emProjetos ?? false;
  const canAccessProjetos = isAdmin || emProjetos;
  const hasPermission = useCallback(
    (permission: string) => isAdmin || permissions.includes(permission),
    [isAdmin, permissions]
  );

  useEffect(() => {
    function handleSessionExpired(event: Event) {
      const detail = (event as CustomEvent<AppErrorDetails>).detail;
      setUser(null);
      setAuthError(null);
      setSessionExpired(
        detail ?? {
          status: 401,
          code: "SESSION_EXPIRED",
          message: "Sua sessão expirou. Entre novamente para continuar.",
        }
      );
    }

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () =>
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUser();
  }, [fetchUser]);

  // Enquanto houver usuário logado, renova o access token em segundo plano.
  useEffect(() => {
    if (!isLoggedIn) return;
    return startSessionKeeper();
  }, [isLoggedIn]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin,
        emProjetos,
        canAccessProjetos,
        permissions,
        hasPermission,
        sessionExpired,
        authError,
        clearSessionExpired,
        fetchUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
