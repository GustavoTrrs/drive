import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

type ToggleOrigin = { x: number; y: number };
type ThemeContextType = {
  isDark: boolean;
  toggle: (origin?: ToggleOrigin) => void;
};

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  toggle: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(() => {
    const stored = localStorage.getItem("theme");
    if (stored) return stored === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  const transitionTimer = useRef<number | null>(null);
  const transitioning = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  useEffect(() => {
    return () => {
      if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
    };
  }, []);

  function applyTheme(next: boolean) {
    const root = document.documentElement;
    root.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setIsDark(next);
  }

  function toggle(origin?: ToggleOrigin) {
    const next = !isDark;
    const doc = document as ViewTransitionDocument;

    if (doc.startViewTransition) {
      if (transitioning.current) return;
      transitioning.current = true;

      const x = origin?.x ?? window.innerWidth - 48;
      const y = origin?.y ?? 48;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      // As variáveis alimentam o @keyframes do ::view-transition-new(root)
      // no CSS. Isso evita depender de Element.animate({ pseudoElement }),
      // que não é suportado em todos os navegadores com View Transitions.
      const root = document.documentElement;
      root.style.setProperty("--theme-x", `${x}px`);
      root.style.setProperty("--theme-y", `${y}px`);
      root.style.setProperty("--theme-radius", `${radius}px`);

      try {
        const transition = doc.startViewTransition(() => {
          flushSync(() => applyTheme(next));
        });

        transition.finished.finally(() => {
          transitioning.current = false;
        });
        return;
      } catch {
        transitioning.current = false;
        applyTheme(next);
        return;
      }
    }

    // Fallback leve para navegadores sem View Transitions.
    const root = document.documentElement;
    if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
    root.classList.add("theme-transition");
    applyTheme(next);
    transitionTimer.current = window.setTimeout(() => {
      root.classList.remove("theme-transition");
      transitionTimer.current = null;
    }, 260);
  }

  return (
    <ThemeContext.Provider value={{ isDark, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() { return useContext(ThemeContext); }
