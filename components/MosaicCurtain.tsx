"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { THEME } from "@/lib/theme";

export type CurtainDirection = 1 | -1;

export type CurtainHandlers = {
  /** Se ejecuta cuando la cortina cubre el 100% de la pantalla. */
  onCovered: () => void;
  /** Se ejecuta al terminar el reveal (la cortina ya está oculta). */
  onDone: () => void;
};

export type MosaicCurtainHandle = {
  play: (direction: CurtainDirection, handlers: CurtainHandlers) => void;
  isRunning: () => boolean;
  cancel: () => void;
};

const MAX_DPR = 2;
const COVER_MS = 210;
const REVEAL_MS = 240;
const CELL_DESKTOP = 64;
const CELL_MOBILE = 48;
const MOBILE_BREAKPOINT = 768;
// Fracción de la fase que ocupa el desfase de la ola; el resto es el escalado de cada bloque.
const SPREAD = 0.55;
// Peso horizontal vs. vertical de la ola diagonal.
const WAVE_X = 0.78;
const WAVE_Y = 0.22;
const JITTER = 0.08;
// Solapamiento en bloques completos para evitar costuras de subpíxel.
const OVERLAP = 0.75;

/** Pseudoaleatorio estable en [0, 1) por celda, para que el jitter no cambie entre pasadas. */
function hash2(x: number, y: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function MosaicCurtain({ ref }: { ref?: Ref<MosaicCurtainHandle> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number | null>(null);
  const runningRef = useRef(false);

  const stop = () => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    runningRef.current = false;
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.style.display = "none";
      // Libera el backing store mientras está inactivo.
      canvas.width = 0;
      canvas.height = 0;
    }
  };

  useImperativeHandle(ref, () => ({
    isRunning: () => runningRef.current,
    cancel: stop,
    play: (direction, handlers) => {
      stop();
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) {
        handlers.onCovered();
        handlers.onDone();
        return;
      }

      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.display = "block";

      const cell = width < MOBILE_BREAKPOINT ? CELL_MOBILE : CELL_DESKTOP;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      // Grilla centrada: el sobrante se reparte en ambos bordes.
      const originX = (width - cols * cell) / 2;
      const originY = (height - rows * cell) / 2;

      const count = cols * rows;
      const xs = new Float32Array(count);
      const ys = new Float32Array(count);
      const delays = new Float32Array(count);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          xs[i] = originX + c * cell;
          ys[i] = originY + r * cell;
          const nx = cols > 1 ? c / (cols - 1) : 0;
          const ny = rows > 1 ? r / (rows - 1) : 0;
          const along = direction === 1 ? nx : 1 - nx;
          const jitter = (hash2(c, r) - 0.5) * 2 * JITTER;
          delays[i] = clamp01(along * WAVE_X + ny * WAVE_Y + jitter) * SPREAD;
        }
      }

      let phase: "cover" | "reveal" = "cover";
      let start = performance.now();
      runningRef.current = true;

      const draw = (t: number, revealing: boolean) => {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = THEME.brand;

        for (let i = 0; i < count; i++) {
          // Con delay ≤ SPREAD, todos los bloques llegan a local = 1 cuando t = 1.
          const local = clamp01((t - delays[i]) / (1 - SPREAD));
          const eased = easeInOut(local);
          const scale = revealing ? 1 - eased : eased;
          if (scale <= 0) continue;

          if (scale >= 1) {
            ctx.fillRect(
              xs[i] - OVERLAP,
              ys[i] - OVERLAP,
              cell + OVERLAP * 2,
              cell + OVERLAP * 2,
            );
          } else {
            const size = cell * scale;
            const inset = (cell - size) / 2;
            ctx.fillRect(xs[i] + inset, ys[i] + inset, size, size);
          }
        }
      };

      const frame = (now: number) => {
        const duration = phase === "cover" ? COVER_MS : REVEAL_MS;
        const t = clamp01((now - start) / duration);
        draw(t, phase === "reveal");

        if (t >= 1) {
          if (phase === "cover") {
            // Pantalla 100% cubierta: intercambio invisible del idioma.
            handlers.onCovered();
            if (!runningRef.current) return;
            phase = "reveal";
            start = performance.now();
          } else {
            stop();
            handlers.onDone();
            return;
          }
        }
        frameRef.current = requestAnimationFrame(frame);
      };

      frameRef.current = requestAnimationFrame(frame);
    },
  }));

  useEffect(() => stop, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-300 h-screen w-screen"
      style={{ display: "none" }}
    />
  );
}
