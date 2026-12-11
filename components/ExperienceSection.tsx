"use client";

import { useRef } from "react";
import { Montserrat, Special_Gothic_Expanded_One } from "next/font/google";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { MotionValue, Variants } from "motion/react";
import ShinyText from "@/components/ShinyText";
import { useT } from "@/lib/i18n/context";
import { THEME } from "@/lib/theme";

const EXPERIENCES = [
  { id: "nexen", company: "@ Nexen E-Logistics" },
  { id: "freelance", company: "Freelance" },
  { id: "bydevs", company: "@ ByDevs" },
  { id: "donfer", company: "@ Grupo Automotriz \"Don Fer\"" },
] as const;

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const specialGothicExpandedOne = Special_Gothic_Expanded_One({
  subsets: ["latin"],
  weight: ["400"],
  fallback: ["sans-serif"],
});

// Same entrance as HeroSection, but triggered when each element scrolls into view.
const EASE_OUT = [0.3, 1, 0.8, 1] as const;
const VIEWPORT = { once: true, amount: 0.2 } as const;

const getRevealVariants = (reduceMotion: boolean): Variants =>
  reduceMotion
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

interface DotItemProps {
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
}

function DotItem({ index, total, scrollYProgress }: DotItemProps) {
  const threshold = total <= 1 ? 0 : index / (total - 0.55);
  const range = 0.08;
  const backgroundColor = useTransform(
    scrollYProgress,
    [threshold, threshold + range],
    ["#000000", THEME.brand]
  );

  return (
    <motion.div
      style={{ backgroundColor }}
      className="relative z-10 mt-5 h-3 w-3 shrink-0 rounded-full border-2 border-brand"
    />
  );
}

export default function ExperienceSection() {
  const t = useT();
  const shouldReduceMotion = useReducedMotion();
  const reveal = getRevealVariants(Boolean(shouldReduceMotion));
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 70%", "end 30%"],
  });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section
      ref={sectionRef}
      id="experiencia"
      className="relative bg-black px-4 py-16 md:px-6 md:py-20"
    >
      <div className="mx-auto max-w-3xl">
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
          className="mb-12 text-center"
        >
          <ShinyText
            text={t.experience.title}
            speed={2}
            delay={0}
            color={THEME.brand}
            shineColor={THEME.brandLight}
            spread={150}
            direction="left"
            yoyo={false}
            pauseOnHover={false}
            disabled={false}
            className={`text-4xl font-black leading-tight lg:text-6xl ${specialGothicExpandedOne.className}`}
          />
        </motion.div>

        <div className="relative flex flex-col">
          <div className="absolute left-3.25 top-0 h-full w-0.75 -translate-x-1/2 rounded-full bg-white/10" />
          <motion.div
            style={{ height: lineHeight }}
            className="absolute left-3.25 top-0 w-0.75 -translate-x-1/2 rounded-full bg-brand"
          />

          {EXPERIENCES.map((exp, index) => {
            const item = t.experience.items[exp.id];
            return (
              <div
                key={exp.id}
                className="mb-6 flex flex-row items-start gap-4"
              >
                <div className="flex w-7 shrink-0 justify-center">
                  <DotItem
                    index={index}
                    total={EXPERIENCES.length}
                    scrollYProgress={scrollYProgress}
                  />
                </div>

                <motion.div
                  variants={reveal}
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT}
                  className="flex-1 rounded-2xl border border-white/10 bg-white/5 p-4 md:p-6"
                >
                  <p
                    className={`${montserrat.className} mb-1 text-sm font-medium text-white/50`}
                  >
                    {item.period}
                  </p>
                  <h3
                    className={`${specialGothicExpandedOne.className} text-md md:text-lg`}
                  >
                    <span className="text-white">{item.role}</span>{" "}
                    <span className="text-brand">{exp.company}</span>
                  </h3>
                  <p
                    className={`${montserrat.className} mt-3 text-sm leading-relaxed text-white/60`}
                  >
                    {item.description}
                  </p>
                </motion.div>
              </div>
            );
          })}

        </div>


      </div>
    </section>
  );
}