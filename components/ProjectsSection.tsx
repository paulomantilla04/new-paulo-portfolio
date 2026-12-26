"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Montserrat, Special_Gothic_Expanded_One } from "next/font/google";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { FaGithub } from "react-icons/fa";
import {
  FiChevronLeft,
  FiChevronRight,
  FiExternalLink,
  FiX,
} from "react-icons/fi";
import Button from "@/components/Button";
import ShinyText from "@/components/ShinyText";
import { useT } from "@/lib/i18n/context";
import { THEME } from "@/lib/theme";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const specialGothicExpandedOne = Special_Gothic_Expanded_One({
  subsets: ["latin"],
  weight: ["400"],
  fallback: ["sans-serif"],
});

const PROJECTS = [
  {
    id: "lachicharra",
    title: "La Chicharra",
    tags: [
      "Next.js",
      "Tailwind CSS",
      "TypeScript",
      "Convex",
      "Better Auth",
      "Stripe",
      "Resend",
      "Motion",
    ],
    images: [
      "/lachicharra/1.webp",
      "/lachicharra/2.webp",
      "/lachicharra/3.webp",
      "/lachicharra/4.webp",
      "/lachicharra/5.webp",
    ],
    github: null,
    website: "https://lachicharra.paulomantilla.dev/",
  },
  {
    id: "citalo",
    title: "Cítalo",
    tags: [
      "Next.js",
      "Tailwind CSS",
      "TypeScript",
      "Convex",
      "Better Auth",
      "Resend",
    ],
    images: [
      "/citalo/citalo-1.webp",
      "/citalo/citalo-2.webp",
      "/citalo/citalo-3.webp",
      "/citalo/citalo-4.webp",
      "/citalo/citalo-5.webp",
    ],
    github: null,
    website: "https://citalo.com.mx/",
  },
  {
    id: "artebymm",
    title: "Artebymm",
    tags: ["Next.js", "Tailwind CSS", "TypeScript", "Supabase", "Resend"],
    images: ["/artebymm/1.webp", "/artebymm/2.webp", "/artebymm/3.webp"],
    github: null,
    website: "https://artebymm.com",
  },
  {
    id: "ieee",
    title: "IEEE ESTl",
    tags: ["React", "Tailwind CSS", "TypeScript", "Resend", "Clerk"],
    images: ["/ieee/1.webp", "/ieee/2.webp", "/ieee/3.webp"],
    github: null,
    website: "https://ieee-estl.com/",
  },
  {
    id: "trueques",
    title: "Trueques Tlahue",
    tags: ["Next.js", "Tailwind CSS", "TypeScript", "Supabase"],
    images: [
      "/trueques/2.webp",
      "/trueques/1.webp",
      "/trueques/3.webp",
      "/trueques/4.webp",
      "/trueques/5.webp",
      "/trueques/6.webp",
    ],
    github: "https://github.com/paulomantilla04/trueques-tlahue",
    website: null,
  },
] as const;

const TRUEQUES_CAPTION_ORDER = [1, 0, 2, 3, 4, 5] as const;

type Project = {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  tags: readonly string[];
  highlights: readonly string[];
  gallery: { src: string; caption: string }[];
  github: string | null;
  website: string | null;
};

type LightboxState = {
  images: { src: string; caption: string }[];
  index: number;
};

const pad = (n: number) => String(n).padStart(2, "0");

// Same entrance curve and blur reveal as HeroSection.
const EASE_OUT = [0.3, 1, 0.8, 1] as const;
const STAGGER = 0.12;

// The projects block is tall (especially stacked on mobile), so trigger on a
// small visible fraction plus a negative bottom margin instead of a large amount.
const REVEAL_VIEWPORT = { once: true, amount: 0.15, margin: "0px 0px -80px 0px" };

const getRevealVariants = (reduceMotion: boolean) => {
  const container: Variants = {
    hidden: {},
    visible: {
      transition: reduceMotion ? { staggerChildren: 0 } : { staggerChildren: STAGGER },
    },
  };

  const item: Variants = reduceMotion
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.3, ease: "easeOut" } },
      }
    : {
        hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
        visible: {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          transition: { duration: 0.8, ease: EASE_OUT },
          // Drop the filter once settled so no ancestor keeps a containing block.
          transitionEnd: { filter: "none" },
        },
      };

  return { container, item };
};

export default function ProjectsSection() {
  const t = useT();
  const shouldReduceMotion = useReducedMotion();
  const revealVariants = getRevealVariants(Boolean(shouldReduceMotion));
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const projects: Project[] = PROJECTS.map((p, idx) => {
    const item = t.projects.items[p.id];
    const captions =
      p.id === "trueques"
        ? TRUEQUES_CAPTION_ORDER.map((i) => item.captions[i])
        : item.captions;

    return {
      id: p.id,
      num: pad(idx + 1),
      title: p.title,
      subtitle: item.subtitle,
      tags: p.tags,
      highlights: item.highlights,
      gallery: p.images.map((src, i) => ({ src, caption: captions[i] ?? "" })),
      github: p.github,
      website: p.website,
    };
  });

  const activeProject = projects[activeProjectIndex];
  const currentSlide = activeProject.gallery[activeSlideIndex] ?? activeProject.gallery[0];

  const selectProject = (index: number) => {
    if (index === activeProjectIndex) return;
    setActiveProjectIndex(index);
    setActiveSlideIndex(0);
    setSlideDirection(1);
  };

  const selectSlide = (nextIndex: number) => {
    const total = activeProject.gallery.length;
    const normalized = (nextIndex + total) % total;
    setSlideDirection(nextIndex >= activeSlideIndex ? 1 : -1);
    setActiveSlideIndex(normalized);
  };

  const closeLightbox = useCallback(() => setLightbox(null), []);

  const prevLightbox = useCallback(
    () =>
      setLightbox((lb) =>
        lb
          ? {
              ...lb,
              index: (lb.index - 1 + lb.images.length) % lb.images.length,
            }
          : null,
      ),
    [],
  );

  const nextLightbox = useCallback(
    () =>
      setLightbox((lb) =>
        lb ? { ...lb, index: (lb.index + 1) % lb.images.length } : null,
      ),
    [],
  );

  useEffect(() => {
    if (!lightbox) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prevLightbox();
      if (e.key === "ArrowRight") nextLightbox();
      if (e.key === "Escape") closeLightbox();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightbox, prevLightbox, nextLightbox, closeLightbox]);

  useEffect(() => {
    if (lightbox) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightbox]);

  const slideVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: shouldReduceMotion ? 0 : dir > 0 ? 18 : -18,
      scale: shouldReduceMotion ? 1 : 0.99,
    }),
    center: {
      opacity: 1,
      x: 0,
      scale: 1,
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: shouldReduceMotion ? 0 : dir > 0 ? -18 : 18,
      scale: shouldReduceMotion ? 1 : 0.99,
    }),
  };

  return (
    <>
      <section
        id="proyectos"
        className="relative bg-black px-4 pt-16 pb-36 md:px-6 md:pt-20 overflow-hidden"
      >
        <div className="relative z-40 mx-auto max-w-5xl">
          <motion.div
            variants={revealVariants.item}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5, margin: "0px 0px -60px 0px" }}
            className="mb-12 text-center"
          >
            <ShinyText
              text={t.projects.title}
              speed={2}
              color={THEME.brand}
              shineColor={THEME.brandLight}
              spread={150}
              direction="left"
              className={`text-4xl font-black lg:text-6xl ${specialGothicExpandedOne.className}`}
            />
          </motion.div>

          <motion.div
            variants={revealVariants.container}
            initial="hidden"
            whileInView="visible"
            viewport={REVEAL_VIEWPORT}
            className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[310px_minmax(0,1fr)] lg:gap-8"
          >
            {/* Left column: Project selector + Stack (desktop) */}
            <motion.aside variants={revealVariants.item} className="flex flex-col gap-5">
              <div
                role="tablist"
                aria-label={t.projects.title}
                className="grid grid-cols-2 gap-2 lg:flex lg:flex-col lg:gap-0 lg:border-t lg:border-white/10"
              >
                {projects.map((project, idx) => {
                  const isActive = idx === activeProjectIndex;
                  return (
                    <motion.button
                      key={project.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => selectProject(idx)}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
                      className={`group relative flex w-full cursor-pointer items-start justify-between gap-2 overflow-hidden rounded-xl border border-white/10 px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:rounded-none lg:border-x-0 lg:border-t-0 lg:border-b lg:border-white/10 lg:px-4 lg:py-4.5 ${
                        isActive
                          ? "border-brand/50 lg:border-white/10"
                          : "hover:bg-white/[0.03]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="activeProjectBg"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="pointer-events-none absolute inset-0 bg-brand/[0.08]"
                        />
                      )}

                      {isActive && (
                        <motion.span
                          layoutId="activeProjectBar"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 34,
                          }}
                          className="pointer-events-none absolute left-0 top-2.5 bottom-2.5 hidden w-0.5 rounded-full bg-brand lg:block"
                        />
                      )}

                      <div className="relative z-10 min-w-0 flex-1">
                        <div className="flex items-baseline gap-2.5">
                          <span
                            className={`${montserrat.className} text-xs font-bold tabular-nums transition-colors ${
                              isActive
                                ? "text-brand"
                                : "text-white/35 group-hover:text-white/55"
                            }`}
                          >
                            {project.num}
                          </span>
                          <span
                            className={`${specialGothicExpandedOne.className} truncate text-sm transition-colors sm:text-base ${
                              isActive
                                ? "text-white"
                                : "text-white/65 group-hover:text-white"
                            }`}
                          >
                            {project.title}
                          </span>
                        </div>
                        <p
                          className={`${montserrat.className} mt-1 hidden pl-6.5 text-xs leading-snug text-white/45 lg:block`}
                        >
                          {project.subtitle}
                        </p>
                      </div>

                      <motion.span
                        animate={{
                          opacity: isActive ? 1 : 0,
                          x: isActive ? 0 : -6,
                        }}
                        transition={{ duration: 0.2 }}
                        className="relative z-10 mt-0.5 hidden shrink-0 text-brand lg:inline-flex"
                        aria-hidden
                      >
                        <FiChevronRight size={16} />
                      </motion.span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Tech stack card (desktop) */}
              <div className="hidden rounded-2xl border border-white/10 bg-white/[0.02] p-4 lg:block">
                <p
                  className={`${montserrat.className} mb-3 text-[11px] font-semibold tracking-wider uppercase text-white/40`}
                >
                  {t.projects.stackLabel}
                </p>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProject.id}
                    initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -6 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-wrap gap-1.5"
                  >
                    {activeProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`${montserrat.className} rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-white/75`}
                      >
                        {tag}
                      </span>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.aside>

            {/* Right column: Active project showcase stage (borderless) */}
            <motion.div
              variants={revealVariants.item}
              className="overflow-hidden rounded-2xl bg-[#080808]"
            >
              {/* Interactive Gallery Viewport */}
              <div className="p-3 sm:p-4 md:p-5">
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={`${t.projects.openLightbox}: ${currentSlide.caption}`}
                  onClick={() =>
                    setLightbox({
                      images: activeProject.gallery,
                      index: activeSlideIndex,
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setLightbox({
                        images: activeProject.gallery,
                        index: activeSlideIndex,
                      });
                    }
                  }}
                  className="group relative aspect-16/10 w-full cursor-zoom-in overflow-hidden rounded-xl bg-[#0f0f0f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <AnimatePresence mode="wait" custom={slideDirection}>
                    <motion.div
                      key={`${activeProject.id}-${activeSlideIndex}`}
                      custom={slideDirection}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.24, ease: "easeOut" }}
                      className="relative h-full w-full"
                    >
                      <Image
                        src={currentSlide.src}
                        alt={
                          currentSlide.caption ||
                          t.projects.previewAlt.replace(
                            "{name}",
                            activeProject.title,
                          )
                        }
                        fill
                        sizes="(max-width: 1024px) 100vw, 680px"
                        className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                      />
                    </motion.div>
                  </AnimatePresence>

                  {/* Prev / Next arrows */}
                  {activeProject.gallery.length > 1 && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-3">
                      <motion.button
                        type="button"
                        aria-label={t.projects.prevImage}
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          selectSlide(activeSlideIndex - 1);
                        }}
                        className="pointer-events-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-md transition-colors hover:border-brand hover:bg-brand hover:text-brand-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        <FiChevronLeft size={18} />
                      </motion.button>
                      <motion.button
                        type="button"
                        aria-label={t.projects.nextImage}
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          selectSlide(activeSlideIndex + 1);
                        }}
                        className="pointer-events-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-md transition-colors hover:border-brand hover:bg-brand hover:text-brand-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        <FiChevronRight size={18} />
                      </motion.button>
                    </div>
                  )}
                </div>

                {/* Caption + Counter */}
                <div className="mt-3 flex items-center justify-between gap-3 px-0.5">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={`${activeProject.id}-${activeSlideIndex}-caption`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className={`${montserrat.className} truncate text-xs text-white/65 sm:text-sm`}
                    >
                      {currentSlide.caption}
                    </motion.p>
                  </AnimatePresence>

                  <span
                    className={`${montserrat.className} shrink-0 text-xs font-medium tabular-nums text-white/40`}
                  >
                    {pad(activeSlideIndex + 1)} / {pad(activeProject.gallery.length)}
                  </span>
                </div>

                {/* Filmstrip thumbnails — zero scrollbar, fixed 6-slot grid so height never jumps */}
                <div className="mt-3 grid grid-cols-6 gap-1.5 sm:gap-2">
                  {activeProject.gallery.map((image, i) => {
                    const isThumbActive = i === activeSlideIndex;
                    return (
                      <motion.button
                        key={image.src}
                        type="button"
                        aria-label={image.caption}
                        aria-pressed={isThumbActive}
                        onClick={() => selectSlide(i)}
                        whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                        className={`relative aspect-16/10 w-full cursor-pointer overflow-hidden rounded-lg bg-[#111] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                          isThumbActive
                            ? "opacity-100"
                            : "opacity-45 hover:opacity-80"
                        }`}
                      >
                        <Image
                          src={image.src}
                          alt={image.caption}
                          fill
                          sizes="(max-width: 768px) 96px, 140px"
                          className="object-cover"
                        />
                        <span
                          aria-hidden
                          className={`pointer-events-none absolute inset-0 rounded-lg border transition-colors ${
                            isThumbActive
                              ? "border-brand"
                              : "border-white/10"
                          }`}
                        />
                        {isThumbActive && (
                          <motion.span
                            layoutId={`activeThumbRing-${activeProject.id}`}
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="pointer-events-none absolute inset-0 rounded-lg ring-2 ring-inset ring-brand"
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Details panel — consistent min-height prevents footer jump when switching projects */}
              <div className="bg-white/[0.02] px-4 py-5 md:min-h-[320px] md:px-6 md:py-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProject.id}
                    initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -10 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3
                          className={`${specialGothicExpandedOne.className} text-xl text-white md:text-2xl`}
                        >
                          {activeProject.title}
                        </h3>
                        <p
                          className={`${montserrat.className} mt-0.5 text-xs text-white/45 sm:text-sm`}
                        >
                          {activeProject.subtitle}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {activeProject.github && (
                          <Button
                            icon={<FaGithub />}
                            label="GitHub"
                            href={activeProject.github}
                            size="small"
                          />
                        )}
                        {activeProject.website && (
                          <Button
                            icon={<FiExternalLink />}
                            label={t.projects.viewSite}
                            href={activeProject.website}
                            size="small"
                          />
                        )}
                      </div>
                    </div>

                    <ul className="flex flex-col gap-2.5">
                      {activeProject.highlights.map((highlight, idx) => (
                        <motion.li
                          key={highlight}
                          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.22,
                            delay: shouldReduceMotion ? 0 : idx * 0.05,
                          }}
                          className="flex items-start gap-2.5"
                        >
                          <span
                            aria-hidden
                            className={`${montserrat.className} shrink-0 font-semibold text-brand`}
                          >
                            —
                          </span>
                          <p
                            className={`${montserrat.className} text-sm leading-relaxed text-white/80`}
                          >
                            {highlight}
                          </p>
                        </motion.li>
                      ))}
                    </ul>

                    {/* Stack on mobile */}
                    <div className="mt-5 flex flex-wrap gap-1.5 pt-2 lg:hidden">
                      {activeProject.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`${montserrat.className} rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-white/75`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/90 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
          >
            <motion.div
              className="relative flex w-full max-w-4xl flex-col items-center px-4"
              onClick={(e) => e.stopPropagation()}
              key={lightbox.index}
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <div className="relative h-[60vh] w-full overflow-hidden rounded-2xl md:h-[75vh]">
                <Image
                  src={lightbox.images[lightbox.index].src}
                  alt={lightbox.images[lightbox.index].caption}
                  fill
                  sizes="(max-width: 768px) 100vw, 896px"
                  className="object-contain"
                />
              </div>

              <p
                className={`${montserrat.className} mt-3 text-sm text-white/65`}
              >
                {lightbox.images[lightbox.index].caption}
              </p>

              <p
                className={`${montserrat.className} mt-1 text-xs tabular-nums text-white/35`}
              >
                {lightbox.index + 1} / {lightbox.images.length}
              </p>
            </motion.div>

            <button
              type="button"
              aria-label={t.projects.prevImage}
              onClick={(e) => {
                e.stopPropagation();
                prevLightbox();
              }}
              className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/40 text-white transition-colors hover:border-brand hover:bg-brand hover:text-brand-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <FiChevronLeft size={20} />
            </button>

            <button
              type="button"
              aria-label={t.projects.nextImage}
              onClick={(e) => {
                e.stopPropagation();
                nextLightbox();
              }}
              className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/40 text-white transition-colors hover:border-brand hover:bg-brand hover:text-brand-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <FiChevronRight size={20} />
            </button>

            <button
              type="button"
              aria-label={t.projects.closeImage}
              onClick={closeLightbox}
              className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <FiX size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
