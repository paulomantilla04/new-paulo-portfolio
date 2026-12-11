"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { flushSync } from "react-dom";
import { MosaicCurtain, type MosaicCurtainHandle } from "@/components/MosaicCurtain";
import { es } from "./dictionaries/es";
import { en } from "./dictionaries/en";
import type { Dictionary, Lang } from "./types";

const DICTIONARIES: Record<Lang, Dictionary> = { es, en };
const STORAGE_KEY = "lang";
const DEFAULT_LANG: Lang = "es";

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

function runCurtain(
  curtainRef: RefObject<MosaicCurtainHandle | null>,
  targetRef: RefObject<Lang | null>,
) {
  const curtain = curtainRef.current;
  const target = targetRef.current;
  if (!target) return;

  if (!curtain) {
    targetRef.current = null;
    commitLang(target);
    return;
  }

  curtain.play(target === "en" ? 1 : -1, {
    onCovered: () => {
      const next = targetRef.current;
      if (next && next !== readStoredLang()) {
        flushSync(() => commitLang(next));
      }
    },
    onDone: () => {
      const next = targetRef.current;
      if (next && next !== readStoredLang()) {
        // El usuario cambió de idioma durante el reveal: otra pasada.
        runCurtain(curtainRef, targetRef);
      } else {
        targetRef.current = null;
      }
    },
  });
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
  const curtainRef = useRef<MosaicCurtainHandle>(null);
  // Último idioma pedido mientras la cortina está en curso (clics rápidos).
  const targetRef = useRef<Lang | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback(
    (next: Lang) => {
      const pending = targetRef.current ?? readStoredLang();
      if (next === pending) return;

      const prefersReducedMotion =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ??
        false;

      if (prefersReducedMotion) {
        curtainRef.current?.cancel();
        targetRef.current = null;
        commitLang(next);
        return;
      }

      targetRef.current = next;
      if (curtainRef.current?.isRunning()) return;
      runCurtain(curtainRef, targetRef);
    },
    [],
  );

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
      <MosaicCurtain ref={curtainRef} />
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
