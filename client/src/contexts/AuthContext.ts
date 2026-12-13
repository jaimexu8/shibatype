import { createContext } from "react";

export interface AuthUser {
  id: string;
  displayName: string;
  email: string;
  coins: number;
  themes: string[];
  selectedTheme: string;
}

export interface AuthContextType {
  currentUser: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, displayName: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setCurrentUser: (user: AuthUser) => void;
  addCoins: (amount: number) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);
