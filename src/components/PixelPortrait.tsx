"use client";

import { useEffect, useRef } from "react";
import { useLoop } from "@/lib/usePixelCanvas";
import { characterFrame, type Expression } from "@/game/sprites/character";
import { DOG, HER, HER_SCRUBS, HIM, HIM_CRUTCHES } from "@/game/sprites/couple";
import { drawCrutches } from "@/game/rides";

export type Who = "him" | "her" | "dog";
const DEFS = { him: HIM, her: HER, dog: DOG };

/** Retrato animado (respira y parpadea) de un personaje. */
export function PixelPortrait({
  who,
  expression = "neutral",
  scale = 6,
  className,
  outfit = "normal",
}: {
  who: Who;
  outfit?: "normal" | "fisio";
  expression?: Expression;
  scale?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fisio = outfit === "fisio";
  const def = fisio && who === "him" ? HIM_CRUTCHES : fisio && who === "her" ? HER_SCRUBS : DEFS[who];
  const pad = 2;
  const w = def.base[0].length + pad * 2;
  const h = def.base.length + pad * 2;

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) ctx.imageSmoothingEnabled = false;
  }, []);

  useLoop((_, t) => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const blink = (t + (who === "her" ? 1.1 : 0)) % 3.2 < 0.14;
    const breathe = Math.floor(t * 2) % 2 === 0 ? 0 : 1;
    const img = characterFrame(def, { expression, blink, tailFrame: Math.floor(t * 6) % 2 });
    const y = pad - (who === "dog" ? 0 : breathe) + (who === "dog" ? 0 : 1);
    ctx.drawImage(img, pad, y);
    if (fisio && who === "him") drawCrutches(ctx, pad, y + img.height - 1);
  });

  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      className={className}
      style={{ width: w * scale, height: h * scale, imageRendering: "pixelated" }}
      aria-hidden
    />
  );
}
