import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import type { ReactNode } from "react";

import type { LoginRequest } from "../types/auth";
import type { UserResponse } from "../types/user";
import { authService } from "../services/authService";
import { userService } from "../services/userService";

interface AuthContextType {
  user: UserResponse | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<UserResponse | null>(null);

  const [isLoading, setIsLoading] = useState(() =>
    Boolean(localStorage.getItem("accessToken")),
  );

  const fetchProfile = useCallback(async (): Promise<void> => {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const userProfile = await userService.getMyProfile();
      setUser(userProfile);
    } catch (error) {
      console.error("Lỗi khi tải thông tin cá nhân:", error);
      localStorage.removeItem("accessToken");
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const initializeAuth = async () => {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        return;
      }

      try {
        const userProfile = await userService.getMyProfile();

        if (!cancelled) {
          setUser(userProfile);
        }
      } catch (error) {
        console.error("Lỗi khi tải thông tin cá nhân:", error);

        if (!cancelled) {
          localStorage.removeItem("accessToken");
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void initializeAuth();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (credentials: LoginRequest): Promise<void> => {
    const response = await authService.login(credentials);

    localStorage.setItem("accessToken", response.accessToken);
    setIsLoading(true);

    await fetchProfile();
  };

  const logout = async (): Promise<void> => {
    const token = localStorage.getItem('accessToken');

    try {
      if (token) {
        await authService.logout(token);
      }
    } catch (error) {
      console.error("Lỗi gọi API logout:", error);
    } finally {
      // 1. Xóa token và reset user state
      localStorage.removeItem('accessToken');
      setUser(null);
      setIsLoading(false);

      // 2. Dùng window.location.href để điều hướng sạch sẽ về Trang chủ
      window.location.href = '/';
    }
  };

  const refreshProfile = async (): Promise<void> => {
    await fetchProfile();
  };

  const isAdmin = Boolean(
    user?.roles?.includes("ADMIN") || user?.roles?.includes("ROLE_ADMIN"),
  );

  const value: AuthContextType = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    isAdmin,
    login,
    logout,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth phải được sử dụng bên trong AuthProvider");
  }

  return context;
};
