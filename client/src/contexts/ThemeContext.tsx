import React, { createContext, useState, useEffect, ReactNode } from "react";
import { Theme, themeByName } from "../styles/themes";
import { useAuth } from "../app/hooks";

interface ThemeContextProps {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

interface ThemeProviderProps {
  children: ReactNode;
}

const ThemeContext = createContext<ThemeContextProps | undefined>(undefined);

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const { currentUser } = useAuth();
  const [theme, setTheme] = useState<Theme>(() =>
    themeByName(currentUser?.selectedTheme)
  );

  useEffect(() => {
    setTheme(themeByName(currentUser?.selectedTheme));
  }, [currentUser?.selectedTheme]);

  useEffect(() => {
    document.documentElement.style.setProperty("--text-color", theme.textColor);
    document.documentElement.style.setProperty(
      "--primary-color",
      theme.primaryColor
    );
    document.documentElement.style.setProperty(
      "--secondary-color",
      theme.secondaryColor
    );
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
