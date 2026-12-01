import type { CSSProperties } from "react";

/**
 * Configura aquí el color principal del portafolio.
 * Solo cambia `brand` por cualquier color HEX (ej. "#FF8B2C", "#2CFF68", "#38BDF8", "#F43F5E")
 * y se aplicará automáticamente en textos destacados, botones, selección de texto,
 * barra de navegación, línea de experiencia, proyectos y wizard.
 */
const BRAND_COLOR = "#FFD23F";

/**
 * Opcional: cambia a un HEX específico si quieres controlar manualmente
 * el tono claro (brillo de títulos y hover del wizard). Si es `null`,
 * se calcula automáticamente a partir de `BRAND_COLOR`.
 */
const BRAND_LIGHT_OVERRIDE: string | null = null;

/**
 * Color del texto cuando se muestra encima del color principal
 * (botones en hover, pestaña activa del nav, texto seleccionado).
 */
const BRAND_FOREGROUND = "#000000";

function lightenHex(hex: string, amount = 0.38): string {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;

  if (!/^[0-9a-fA-F]{6}$/.test(full)) return hex;

  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);

  const mix = (channel: number) =>
    Math.round(channel + (255 - channel) * amount)
      .toString(16)
      .padStart(2, "0");

  return `#${mix(r)}${mix(g)}${mix(b)}`;
}

export const THEME = {
  brand: BRAND_COLOR,
  brandLight: BRAND_LIGHT_OVERRIDE ?? lightenHex(BRAND_COLOR),
  brandForeground: BRAND_FOREGROUND,
} as const;

export const themeCssVars = {
  "--brand": THEME.brand,
  "--brand-light": THEME.brandLight,
  "--brand-foreground": THEME.brandForeground,
} as CSSProperties;

export function ThemeStyle() {
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `:root{--brand:${THEME.brand};--brand-light:${THEME.brandLight};--brand-foreground:${THEME.brandForeground};}`,
      }}
    />
  );
}
