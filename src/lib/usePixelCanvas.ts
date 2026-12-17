"use client";

import { useEffect, useRef } from "react";

export interface PixelSize {
  W: number;
  H: number;
  scale: number;
}

/**
 * Ajusta un canvas a pantalla completa con una resolución interna baja
 * (pixel art) y un escalado entero para que los píxeles se vean nítidos.
 * Mobile first: en un teléfono se ven ~130 px de ancho a escala 3.
 */
export function usePixelCanvas(minW = 128, minH = 180) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useRef<PixelSize>({ W: 160, H: 240, scale: 2 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scale = Math.max(2, Math.min(Math.floor(vw / minW), Math.floor(vh / minH)));
      const W = Math.ceil(vw / scale);
      const H = Math.ceil(vh / scale);
      canvas.width = W;
      canvas.height = H;
      canvas.style.width = `${W * scale}px`;
      canvas.style.height = `${H * scale}px`;
      size.current = { W, H, scale };
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.imageSmoothingEnabled = false;
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [minW, minH]);

  /** Convierte un evento de puntero a coordenadas internas del canvas. */
  const toCanvas = (e: { clientX: number; clientY: number }) => {
    const canvas = canvasRef.current!;
    const r = canvas.getBoundingClientRect();
    const { scale } = size.current;
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
  };

  return { canvasRef, size, toCanvas };
}

/** Bucle de animación con delta time (segundos). */
export function useLoop(cb: (dt: number, t: number) => void) {
  const cbRef = useRef(cb);
  cbRef.current = cb;
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const start = last;
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      cbRef.current(dt, Math.max(0, (now - start) / 1000));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
}
