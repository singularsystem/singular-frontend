"use client";
export const dynamic = "force-dynamic";
import { buildAuthHeaders, COOKIE_SESSION_TOKEN } from "@/lib/auth-headers";
import { AuthUser } from "@/types/usuario";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

interface AuthContextType {
  token: string | null;
  isAuthenticated: boolean;
  user: AuthUser | null;
  isLoading: boolean;
  login: (token: string, expirationIso: string, userData: AuthUser) => void;
  logout: () => void;
  fetchUser: (token?: string | null) => Promise<boolean>;
  setupAutoLogout: (expirationTs: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function clearLegacyTokenStorage() {
  try {
    localStorage.removeItem("authToken");
    localStorage.removeItem("tokenExpiration");
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const isMountedRef = useRef(false);
  const tokenRef = useRef<string | null>(null);
  const pathnameRef = useRef(pathname);
  const logoutTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const logout = useCallback(async () => {
    if (logoutTimerRef.current) {
      clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = null;
    }

    const currentToken = tokenRef.current;

    try {
      await fetch(`${apiUrl}/api/v1/users/logout`, {
        method: "POST",
        credentials: "include",
        headers: buildAuthHeaders(currentToken),
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      clearLegacyTokenStorage();
      try {
        sessionStorage.clear();
      } catch {
        // Ignore storage errors in restricted contexts
      }
      setToken(null);
      setUser(null);
      const currentPath = pathnameRef.current;
      const isPublicRoute =
        currentPath === "/" ||
        currentPath.startsWith("/login") ||
        currentPath.startsWith("/cadastro") ||
        currentPath.startsWith("/primeiro-acesso") ||
        currentPath.startsWith("/recuperar-senha") ||
        currentPath.startsWith("/validar") ||
        currentPath.startsWith("/termo") ||
        currentPath.startsWith("/privacidade") ||
        currentPath.startsWith("/cookies");
      if (isMountedRef.current && !isPublicRoute) {
        router.push("/login");
      }
    }
  }, [apiUrl, router]);

  const fetchUser = useCallback(
    async (currentAuthToken?: string | null) => {
      try {
        const response = await fetch(`${apiUrl}/api/v1/users/me`, {
          method: "GET",
          credentials: "include",
          headers: buildAuthHeaders(currentAuthToken, {
            "Content-Type": "application/json",
          }),
        });

        if (response.status === 401) {
          clearLegacyTokenStorage();
          setToken(null);
          setUser(null);
          return false;
        }

        if (!response.ok) throw new Error("Failed to fetch user data");

        const result = await response.json();
        setUser({
          id: result.data.id,
          email: result.data.email,
          fullName: result.data.fullName,
          dateOfBirth: result.data.formattedDateOfBirth,
          city: result.data.city,
          state: result.data.state,
          sex: result.data.sex,
          age: result.data.age,
          address: result.data.address,
          userName: result.data.userName,
          schoolName: result.data.schoolName,
          schoolID: result.data.schoolID,
          roles: result.data.roles,
          lastLogin: result.data.lastLogin,
          status: result.data.status,
          mustChangePassword: result.data.mustChangePassword,
          twoFactorEnabled: Boolean(result.data.twoFactorEnabled),
          mfaSetupRequired: Boolean(result.data.mfaSetupRequired),
          localLastLogin: result.data.localLastLogin,
          formattedDateOfBirth: result.data.formattedDateOfBirth,
          planType: result.data.planType,
          planStatus: result.data.planStatus,
          quotaDocuments: result.data.quotaDocuments,
          quotaUsed: result.data.quotaUsed,
          planEndDate: result.data.planEndDate ?? null,
        });
        return true;
      } catch (error) {
        console.error("Error fetching user:", error);
        setToken(null);
        setUser(null);
        return false;
      }
    },
    [apiUrl],
  );

  const setupAutoLogout = useCallback(
    (expirationTs: number) => {
      if (logoutTimerRef.current) {
        clearTimeout(logoutTimerRef.current);
        logoutTimerRef.current = null;
      }

      const buffer = 30000;
      const timeUntilExpiry = expirationTs - Date.now() - buffer;

      if (timeUntilExpiry > 0) {
        logoutTimerRef.current = setTimeout(() => {
          logout();
        }, timeUntilExpiry);
      } else {
        logout();
      }
    },
    [logout],
  );

  const fetchUserRef = useRef(fetchUser);
  useEffect(() => {
    fetchUserRef.current = fetchUser;
  }, [fetchUser]);

  useEffect(() => {
    isMountedRef.current = true;
    clearLegacyTokenStorage();

    let cancelled = false;
    const initializeAuth = async () => {
      const success = await fetchUserRef.current(null);
      if (!cancelled) {
        if (success) {
          setToken(COOKIE_SESSION_TOKEN);
        }
        setIsLoading(false);
      }
    };

    initializeAuth();
    return () => {
      cancelled = true;
      isMountedRef.current = false;
      if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
    };
  }, []);

  const login = useCallback(
    (newToken: string, expirationIso: string, userData: AuthUser) => {
      clearLegacyTokenStorage();
      const expTs = new Date(expirationIso).getTime();
      setToken(newToken || COOKIE_SESSION_TOKEN);
      setUser(userData);
      setupAutoLogout(expTs);
      fetchUser(newToken);
    },
    [fetchUser, setupAutoLogout],
  );

  const isAuthenticated = Boolean(token);

  const contextValue = useMemo(
    () => ({
      token,
      isAuthenticated,
      isLoading,
      user,
      login,
      logout,
      fetchUser,
      setupAutoLogout,
    }),
    [
      token,
      isAuthenticated,
      isLoading,
      user,
      login,
      logout,
      fetchUser,
      setupAutoLogout,
    ],
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const useOptionalAuth = () => {
  return useContext(AuthContext) ?? null;
};
