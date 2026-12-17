"use client";

import { useEffect, useRef } from "react";
import type { Grid, Palette } from "@/game/pixel";

/** Ícono pixel art dibujado desde una matriz de texto. */
export function PixelIcon({ grid, palette, scale = 4 }: { grid: Grid; palette: Palette; scale?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const w = Math.max(...grid.map((r) => r.length));
  const h = grid.length;
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    grid.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (!palette[c]) return;
        ctx.fillStyle = palette[c];
        ctx.fillRect(x, y, 1, 1);
      }),
    );
  }, [grid, palette, w, h]);
  return <canvas ref={ref} width={w} height={h} style={{ width: w * scale, height: h * scale, imageRendering: "pixelated" }} aria-hidden />;
}

/** Cuadro con una foto (montañas, sol y un corazón). */
export const FRAME_ICON: Grid = [
  "kkkkkkkkkkkkkkkk",
  "koooooooooooooOk",
  "kokkkkkkkkkkkkOk",
  "kok" + "sssssssyys" + "kOk",
  "kok" + "sppsppsyys" + "kOk",
  "kok" + "spppppssss" + "kOk",
  "kok" + "sspppsgsss" + "kOk",
  "kok" + "sggpggGgss" + "kOk",
  "kok" + "gGgggGgggG" + "kOk",
  "kokkkkkkkkkkkkOk",
  "kOOOOOOOOOOOOOOk",
  "kkkkkkkkkkkkkkkk",
];
export const FRAME_PALETTE: Palette = {
  k: "#2b1d2e",
  o: "#c98a4a",
  O: "#8a5a36",
  s: "#9edbff",
  y: "#ffd84a",
  p: "#ff5d7a",
  g: "#57a85a",
  G: "#3f8a43",
};

/** Pin de ubicación. */
export const PIN_ICON: Grid = [
  "...kkkkk...",
  ".kkrrrrrkk.",
  ".krrrrrrrk.",
  "krrrwwwrrrk",
  "krrwwwwwrrk",
  "krrwwwwwrrk",
  "krrrwwwrrrk",
  ".krrrrrrrk.",
  ".kkrrrrrkk.",
  "..krrrrrk..",
  "...krrrk...",
  "....krk....",
  ".....k.....",
];
export const PIN_PALETTE: Palette = { k: "#2b1d2e", r: "#ff5d7a", w: "#fff6e9" };
export const PIN_HOME_PALETTE: Palette = { k: "#2b1d2e", r: "#4a7bd1", w: "#fff6e9" };
