import React, { createContext, useState, useEffect, ReactNode } from "react";
import { Theme, dark } from "../styles/themes";
import { useAuth } from "../app/hooks";
import api from "../services/api";

interface ThemeContextProps {
  theme: Theme;
  themes: Theme[];
  selectTheme: (name: string) => void;
}

interface ThemeProviderProps {
  children: ReactNode;
}

const ThemeContext = createContext<ThemeContextProps | undefined>(undefined);

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const { currentUser } = useAuth();
  const [themes, setThemes] = useState<Theme[]>([dark]);
  const [themeName, setThemeName] = useState(
    currentUser?.selectedTheme ?? dark.name
  );

  useEffect(() => {
    api
      .get<{ themes: Theme[] }>("/api/store/themes")
      .then((response) => setThemes(response.data.themes))
      .catch((error) => console.error("Failed to load themes:", error));
  }, []);

  useEffect(() => {
    setThemeName(currentUser?.selectedTheme ?? dark.name);
  }, [currentUser?.selectedTheme]);

  const theme = themes.find((t) => t.name === themeName) ?? dark;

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
    <ThemeContext.Provider value={{ theme, themes, selectTheme: setThemeName }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;
