import { ReactNode, useCallback, useEffect, useState } from "react";
import api from "../services/api";
import { AuthContext, AuthUser } from "./AuthContext";

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps): JSX.Element => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<AuthUser>("/api/auth/me")
      .then((response) => setCurrentUser(response.data))
      .catch(() => setCurrentUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post<AuthUser>("/api/auth/login", {
      email,
      password,
    });
    setCurrentUser(response.data);
  }, []);

  const signup = useCallback(
    async (email: string, displayName: string, password: string) => {
      const response = await api.post<AuthUser>("/api/auth/signup", {
        email,
        displayName,
        password,
      });
      setCurrentUser(response.data);
    },
    []
  );

  const logout = useCallback(async () => {
    await api.post("/api/auth/logout");
    setCurrentUser(null);
  }, []);

  const addCoins = useCallback(async (amount: number) => {
    const response = await api.post<AuthUser>("/api/user/me/coins", {
      coinsToAdd: amount,
    });
    setCurrentUser(response.data);
  }, []);

  const value = {
    currentUser,
    login,
    signup,
    logout,
    setCurrentUser,
    addCoins,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
