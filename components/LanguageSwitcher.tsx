"use client";

import { Montserrat } from "next/font/google";
import { useLang, useT } from "@/lib/i18n/context";
import type { Lang } from "@/lib/i18n/types";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const flagClass = "h-3.5 w-5 shrink-0 rounded-[2px] ring-1 ring-white/20";

function SpainFlag() {
  return (
    <svg viewBox="0 0 3 2" className={flagClass} aria-hidden>
      <rect width="3" height="2" fill="#AA151B" />
      <rect y="0.5" width="3" height="1" fill="#F1BF00" />
    </svg>
  );
}

function UKFlag() {
  return (
    <svg viewBox="0 0 60 30" className={flagClass} aria-hidden>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 60,30 M60,0 0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 60,30 M60,0 0,30" stroke="#C8102E" strokeWidth="3" />
      <path d="M30,0 V30 M0,15 H60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 V30 M0,15 H60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

const FLAGS: Record<Lang, React.ReactNode> = {
  es: <SpainFlag />,
  en: <UKFlag />,
};

type LanguageSwitcherProps = {
  // tighter padding for the mobile dock, matching the GooeyNav item height
  compact?: boolean;
};

export default function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { lang, setLang } = useLang();
  const t = useT();
  const nextLang: Lang = lang === "es" ? "en" : "es";
  const nextLabel = nextLang === "es" ? t.language.es : t.language.en;

  return (
    <button
      type="button"
      aria-label={`${t.language.label}: ${nextLabel}`}
      title={nextLabel}
      onClick={() => setLang(nextLang)}
      className={`${montserrat.className} flex items-center rounded-xl font-bold text-white cursor-pointer ${compact ? "gap-1.5 px-2.5 py-2.5 text-[13px] leading-5 active:bg-white/10" : "gap-2 px-4 py-2 hover:bg-white/10 hover:text-brand"} select-none transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand`}
    >
      {FLAGS[lang]}
      {lang.toUpperCase()}
    </button>
  );
}
