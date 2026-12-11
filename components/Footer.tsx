"use client";

import { Montserrat, Special_Gothic_Expanded_One } from "next/font/google";
import Button from "@/components/Button";
import PatternWaves from "@/components/PatternWaves";
import { FaGithub, FaLinkedin, FaInstagram } from "react-icons/fa";
import { useT } from "@/lib/i18n/context";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const specialGothicExpandedOne = Special_Gothic_Expanded_One({
  subsets: ["latin"],
  weight: ["400"],
  fallback: ["sans-serif"],
});

export default function Footer() {
  const t = useT();
  return (
    <footer
      id="contacto"
      className="relative w-full bg-black pt-16 pb-28 md:py-16 px-6 flex flex-col items-center justify-center gap-6 text-center overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 z-0">
        <PatternWaves
          preset="lines"
          pattern="line"
          wave="silk"
          interactive={false}
          color="#ec4899"
          backgroundColor="#000000"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 z-1 bg-linear-to-b from-black via-transparent to-transparent" />



      <div className="relative z-10 flex flex-col items-center justify-center gap-6 text-center">

        <h1 className={`${specialGothicExpandedOne.className} text-white font-bold text-4xl md:text-6xl uppercase`}>
          Paulo <span className="text-brand">Mantilla</span>
        </h1>

        <p
          className={`${montserrat.className} text-white text-sm md:text-base font-medium tracking-wide`}
        >
          {t.footer.role}
        </p>

        <div className="w-16 h-0.5 bg-white rounded-full" />

        <p className={`${montserrat.className} text-white text-sm max-w-sm`}>
          {t.footer.cta}
        </p>

        <div className="flex gap-3">
          <Button
            icon={<FaGithub />}
            label="GitHub"
            type="iconOnly"
            href="https://github.com/paulomantilla04"
          />
          <Button
            icon={<FaLinkedin />}
            label="LinkedIn"
            type="iconOnly"
            href="https://linkedin.com/in/paulomantilla04"
          />
          <Button
            icon={<FaInstagram />}
            label="Instagram"
            type="iconOnly"
            href="https://instagram.com/paulomanher"
          />
        </div>

        <div className="w-16 h-0.5 bg-white/20 rounded-full" />

        <p className={`${montserrat.className} text-white text-xs`}>
          © {new Date().getFullYear()} Paulo Mantilla. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
