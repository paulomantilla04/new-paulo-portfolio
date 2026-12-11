"use client";

import GradientASCII from "@/components/GradientASCII";
import { Montserrat, Special_Gothic_Expanded_One } from "next/font/google";
import Button from "@/components/Button";
import ProjectWizard from "@/components/ProjectWizard";
import { RiLinkedinBoxFill, RiGithubFill, RiAttachmentLine, RiInstagramFill } from "@remixicon/react";
import { useT } from "@/lib/i18n/context";
import { motion, useReducedMotion, type Variants } from "motion/react";


const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const specialGothicExpandedOne = Special_Gothic_Expanded_One({
  subsets: ["latin"],
  weight: ["400"],
  fallback: ["sans-serif"],
});

// Same curve as the Button hover sweep.
const EASE_OUT = [0.3, 1, 0.8, 1] as const;

// GradientASCII reveals over INTRO_SECONDS (1s); content lands while the
// background is mid-reveal and settles shortly after it finishes.
const INTRO_DELAY = 0.35;
const STAGGER = 0.12;

const getHeroVariants = (reduceMotion: boolean) => {
  const container: Variants = {
    hidden: {},
    visible: {
      transition: reduceMotion
        ? { staggerChildren: 0 }
        : { delayChildren: INTRO_DELAY, staggerChildren: STAGGER },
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

  const socials: Variants = {
    hidden: {},
    visible: {
      transition: reduceMotion ? { staggerChildren: 0 } : { staggerChildren: 0.07 },
    },
  };

  const social: Variants = reduceMotion
    ? item
    : {
        hidden: { opacity: 0, y: 16, scale: 0.9 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.6, ease: EASE_OUT },
        },
      };

  return { container, item, socials, social };
};

export default function HeroSection() {
  const t = useT();
  const shouldReduceMotion = useReducedMotion();
  const variants = getHeroVariants(Boolean(shouldReduceMotion));
  return (
    <section id="inicio" className="relative w-full h-screen overflow-hidden bg-black">
      <div className="absolute inset-0 z-0">
        <GradientASCII
          colors={["#ff007e", "#fff6fb", "#ffa5de", "#f838b1"]}
        />
      </div>

      <div className="absolute inset-0 z-1 bg-linear-to-b from-transparent via-transparent to-black pointer-events-none" />

      <motion.div
        className={`relative z-10 flex flex-col items-center justify-center h-full text-white `}
        variants={variants.container}
        initial="hidden"
        animate="visible"
      >
        <motion.h1 variants={variants.item} className={`text-4xl lg:text-6xl font-black ${specialGothicExpandedOne.className} text-center leading-tight max-w-2xl`}>{t.hero.greetingPrefix}<span className="text-brand">{t.hero.name}</span></motion.h1>
        <motion.p variants={variants.item} className={`text-md px-6 lg:text-xl mt-4 text-white font-medium ${montserrat.className} text-center max-w-2xl`}>
          {t.hero.descriptionPrefix}<span className="text-brand font-bold">{t.hero.roleSoftware}</span>{t.hero.and}<span className="text-brand font-bold">{t.hero.roleWeb}</span>{t.hero.descriptionSuffix}
        </motion.p>
        <div className="flex flex-col items-center gap-4 mt-8 md:justify-start">
          <motion.div variants={variants.item}>
            <ProjectWizard />
          </motion.div>
          <motion.div variants={variants.socials} className="flex flex-row gap-4">
            <motion.div variants={variants.social}>
              <Button icon={<RiLinkedinBoxFill size={36} />} label="LinkedIn" type="iconOnly" href="https://www.linkedin.com/in/paulomantilla04/"/>
            </motion.div>
            <motion.div variants={variants.social}>
              <Button icon={<RiGithubFill size={36} />} label="GitHub" type="iconOnly" href="https://github.com/paulomantilla04" />
            </motion.div>
            <motion.div variants={variants.social}>
              <Button icon={<RiAttachmentLine size={36} />} label="CV" type="iconOnly" download="paulo-resume.pdf" src="paulo-resume.pdf"/>
            </motion.div>
            <motion.div variants={variants.social}>
              <Button icon={<RiInstagramFill size={36} />} label="Instagram" type="iconOnly" href="https://www.instagram.com/paulomanher/" />
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}