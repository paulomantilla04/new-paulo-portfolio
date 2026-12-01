"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { es } from "./dictionaries/es";
import { en } from "./dictionaries/en";
import type { Dictionary, Lang } from "./types";

const DICTIONARIES: Record<Lang, Dictionary> = { es, en };
const STORAGE_KEY = "lang";
const DEFAULT_LANG: Lang = "es";

type ViewTransition = {
  finished: Promise<void>;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransition;
};

let currentLang: Lang | null = null;
const listeners = new Set<() => void>();

function readStoredLang(): Lang {
  if (currentLang) return currentLang;
  if (typeof window === "undefined") return DEFAULT_LANG;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  currentLang = stored === "es" || stored === "en" ? stored : DEFAULT_LANG;
  return currentLang;
}

function subscribeLang(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getServerLang(): Lang {
  return DEFAULT_LANG;
}

function commitLang(next: Lang) {
  currentLang = next;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, next);
  }
  listeners.forEach((listener) => listener());
}

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(
    subscribeLang,
    readStoredLang,
    getServerLang,
  );
  const [fallbackVeil, setFallbackVeil] = useState(false);
  const fallbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
    };
  }, []);

  const setLang = useCallback(
    (next: Lang) => {
      if (next === lang) return;

      const prefersReducedMotion =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ??
        false;

      if (prefersReducedMotion) {
        commitLang(next);
        return;
      }

      const doc = document as DocumentWithViewTransition;

      if (typeof doc.startViewTransition === "function") {
        document.documentElement.setAttribute("data-lang-transition", "");
        try {
          const transition = doc.startViewTransition(() => {
            flushSync(() => {
              commitLang(next);
            });
          });
          transition.finished.finally(() => {
            document.documentElement.removeAttribute("data-lang-transition");
          });
        } catch {
          document.documentElement.removeAttribute("data-lang-transition");
          commitLang(next);
        }
        return;
      }

      // Fallback for browsers without View Transitions API
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
      setFallbackVeil(true);
      fallbackTimerRef.current = window.setTimeout(() => {
        commitLang(next);
        setFallbackVeil(false);
        fallbackTimerRef.current = null;
      }, 140);
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {fallbackVeil && (
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14, ease: "easeInOut" }}
            className="pointer-events-none fixed inset-0 z-300 bg-black/50 backdrop-blur-xs"
          />
        )}
      </AnimatePresence>
    </LanguageContext.Provider>
  );
}

export function useLang(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLang must be used within a LanguageProvider");
  }
  return ctx;
}

export function useT(): Dictionary {
  const { lang } = useLang();
  return DICTIONARIES[lang];
}
