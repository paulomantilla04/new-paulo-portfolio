"use client";

import { useEffect, useRef, useState } from "react";
import { Montserrat } from "next/font/google";
import {
  RiBriefcase4Line,
  RiCodeBoxLine,
  RiHome5Line,
  RiMailLine,
} from "@remixicon/react";
import { useT } from "@/lib/i18n/context";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { GooeyNav } from "@/components/ui/gooey-nav";
import { THEME } from "@/lib/theme";
import GradualBlur from "@/components/GradualBlur";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const SECTION_IDS = ["inicio", "experiencia", "proyectos", "contacto"] as const;
type SectionId = (typeof SECTION_IDS)[number];

const SECTION_ICONS: Record<SectionId, React.ReactNode> = {
  inicio: <RiHome5Line />,
  experiencia: <RiBriefcase4Line />,
  proyectos: <RiCodeBoxLine />,
  contacto: <RiMailLine />,
};

// opaque on purpose: the gooey neck overlaps the tiles, so any alpha shows a seam
const BAR_COLOR = "#161616";

// above section content (max z-40), below the nav/menu (z-50/z-100) and overlays
const TOP_BLUR_Z = 45;

// fallback for browsers without `scrollend`
const SCROLL_LOCK_MS = 1000;

export default function Navbar() {
  const t = useT();
  const SECTIONS = SECTION_IDS.map((id) => ({ id, label: t.nav[id] }));
  const [activeId, setActiveId] = useState<SectionId>("inicio");
  // while a click-triggered smooth scroll runs, ignore the sections it passes through
  const scrollLock = useRef(false);
  const cancelScrollLock = useRef<(() => void) | null>(null);

  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !scrollLock.current) {
            setActiveId(entry.target.id as SectionId);
          }
        });
      },
      { threshold: 0.5 }
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      cancelScrollLock.current?.();
    };
  }, []);

  const scrollToSection = (id: SectionId) => {
    setActiveId(id);

    const target = document.getElementById(id);
    if (!target) return;

    cancelScrollLock.current?.();
    scrollLock.current = true;
    const release = () => {
      scrollLock.current = false;
      window.clearTimeout(timer);
      window.removeEventListener("scrollend", release);
      if (cancelScrollLock.current === release) cancelScrollLock.current = null;
    };
    const timer = window.setTimeout(release, SCROLL_LOCK_MS);
    cancelScrollLock.current = release;
    window.addEventListener("scrollend", release);

    target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* hidden by breakpoint, not unmounted: GradualBlur re-measures itself once it is shown */}
      <GradualBlur
        position="top"
        target="page"
        height="7rem"
        strength={2}
        layers={6}
        curve="bezier"
        exponential
        tint="rgba(0, 0, 0, 0.45)"
        autoHide
        zIndex={TOP_BLUR_Z}
        className="hidden md:block"
      />
      <GradualBlur
        position="bottom"
        target="page"
        height="calc(6.5rem + env(safe-area-inset-bottom, 0px))"
        strength={1.5}
        layers={6}
        curve="bezier"
        exponential
        tint="rgba(0, 0, 0, 0.35)"
        autoHide="scroll"
        zIndex={TOP_BLUR_Z}
        className="md:hidden"
      />
      <div
        className={`${montserrat.className} hidden md:flex fixed top-6 left-1/2 -translate-x-1/2 z-100 items-center gap-2`}
      >
        {/* items carry no href: GooeyNav renders buttons, so next/link and usePathname stay out of the hash scrolling */}
        <GooeyNav
          items={SECTIONS.map((s) => s.label)}
          value={SECTION_IDS.indexOf(activeId)}
          onChange={(i) => scrollToSection(SECTION_IDS[i])}
          activeColor={THEME.brand}
          activeLabelColor={THEME.brandForeground}
          barColor={BAR_COLOR}
          inactiveLabelColor="#fff"
          itemClassName="font-bold text-base leading-5 select-none hover:text-brand"
        />
        <div className="rounded-xl" style={{ backgroundColor: BAR_COLOR }}>
          <LanguageSwitcher />
        </div>
      </div>

      {/* mobile dock: icons only, the active section also shows its label (~335px wide with "Experiencia") */}
      <div
        className={`${montserrat.className} md:hidden fixed left-1/2 -translate-x-1/2 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-100 flex items-center gap-2`}
      >
        <GooeyNav
          items={SECTIONS.map((s) => ({ label: s.label, icon: SECTION_ICONS[s.id] }))}
          value={SECTION_IDS.indexOf(activeId)}
          onChange={(i) => scrollToSection(SECTION_IDS[i])}
          size="sm"
          separation={10}
          radius={12}
          activeLabelOnly
          activeColor={THEME.brand}
          activeLabelColor={THEME.brandForeground}
          barColor={BAR_COLOR}
          inactiveLabelColor="#fff"
          itemClassName="font-bold px-2.5 py-2.5 text-[13px] leading-5 select-none [&_svg]:size-[18px]"
        />
        <div className="rounded-xl" style={{ backgroundColor: BAR_COLOR }}>
          <LanguageSwitcher compact />
        </div>
      </div>
    </>
  );
}
