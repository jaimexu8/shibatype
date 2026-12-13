import { createContext } from "react";

export interface UserData {
  coins: number;
  themes: string[];
  selectedTheme: string;
}

export interface UserContextType {
  userData: UserData | null;
  updateUserData: () => Promise<void>;
  addCoins: (amount: number) => Promise<void>;
}

export const UserContext = createContext<UserContextType | undefined>(
  undefined
);
