"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Theme = "dark" | "light" | "obsidian";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (next: Theme) => void;
  toggleTheme: () => void;
  pinnedSign: string;
  setPinnedSign: (slug: string) => void;
}

const THEME_META_COLORS: Record<Theme, string> = {
  dark: "#061224",
  obsidian: "#090a0d",
  light: "#0b276b",
};

const THEME_ORDER: Theme[] = ["light", "dark", "obsidian"];

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
  pinnedSign: "leo",
  setPinnedSign: () => {},
});

function isNativeOrPreviewRuntime(): boolean {
  if (typeof window === "undefined") return false;
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  const isLocalPreview =
    (window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    window.location.search.includes("native_preview=1");
  return Boolean(cap?.isNativePlatform?.() || isLocalPreview);
}

function applyThemeToDocument(next: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", next);
  try {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = THEME_META_COLORS[next];
    window.dispatchEvent(new CustomEvent("abrag:theme-changed", { detail: next }));
  } catch {
    // ignore DOM errors
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [pinnedSign, setPinnedSignState] = useState<string>("leo");

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("falak_theme") as Theme | null;
      if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "obsidian") {
        setThemeState(savedTheme);
        applyThemeToDocument(savedTheme);
      } else {
        const defaultTheme: Theme = isNativeOrPreviewRuntime() ? "light" : "dark";
        setThemeState(defaultTheme);
        applyThemeToDocument(defaultTheme);
      }
      const savedSign = localStorage.getItem("falak_pinned_sign");
      if (savedSign) setPinnedSignState(savedSign);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setTheme = (next: Theme) => {
    setThemeState(next);
    applyThemeToDocument(next);
    try {
      localStorage.setItem("falak_theme", next);
    } catch {
      // ignore
    }
  };

  const toggleTheme = () => {
    setThemeState((prev) => {
      const idx = THEME_ORDER.indexOf(prev);
      const next: Theme = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
      applyThemeToDocument(next);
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
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, pinnedSign, setPinnedSign }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useFalakTheme() {
  return useContext(ThemeContext);
}
