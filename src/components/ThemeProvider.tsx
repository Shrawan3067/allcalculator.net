"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
  useRef,
} from "react";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Always initialize to "light" so SSR and initial client hydration match.
  // Pre-paint theme class is already handled by the anti-FOUC script in layout.tsx.
  const [theme, setTheme] = useState<Theme>("light");
  const hasInitialized = useRef(false);

  const applyTheme = useCallback((t: Theme) => {
    const root = document.documentElement;
    if (t === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, []);

  // Load saved/preferred theme after mount
  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      const saved = localStorage.getItem("theme") as Theme | null;
      const preferred = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";
      const initialTheme = saved ?? preferred;

      setTheme(initialTheme);
      applyTheme(initialTheme);
    }
  }, [applyTheme]);

  useEffect(() => {
    if (hasInitialized.current) {
      applyTheme(theme);
    }
  }, [theme, applyTheme]);

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";

    // Disable transitions for instant theme change
    document.body.classList.add("theme-changing");

    setTheme(next);
    applyTheme(next);

    // Only access localStorage on client
    if (typeof window !== "undefined") {
      localStorage.setItem("theme", next);
    }

    // Re-enable transitions after a brief delay
    setTimeout(() => {
      document.body.classList.remove("theme-changing");
    }, 50);
  }, [theme, applyTheme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
