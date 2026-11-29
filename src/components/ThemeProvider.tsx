"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  pinnedSign: string;
  setPinnedSign: (slug: string) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  toggleTheme: () => {},
  pinnedSign: "leo",
  setPinnedSign: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [pinnedSign, setPinnedSignState] = useState<string>("leo");

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("falak_theme") as Theme | null;
      if (savedTheme === "light" || savedTheme === "dark") {
        setTheme(savedTheme);
        document.documentElement.setAttribute("data-theme", savedTheme);
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
      }
      const savedSign = localStorage.getItem("falak_pinned_sign");
      if (savedSign) setPinnedSignState(savedSign);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("falak_theme", next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const setPinnedSign = (slug: string) => {
    setPinnedSignState(slug);
    try {
      localStorage.setItem("falak_pinned_sign", slug);
    } catch {
      // ignore
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, pinnedSign, setPinnedSign }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useFalakTheme() {
  return useContext(ThemeContext);
}
