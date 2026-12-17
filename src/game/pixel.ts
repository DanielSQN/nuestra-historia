/**
 * Núcleo de pixel art: los sprites se definen como matrices de texto
 * (una letra = un color de la paleta, "." = transparente) y se
 * convierten a canvas una sola vez (cache).
 */

export type Grid = string[];
export type Palette = Record<string, string>;

/** Sobrescribe una zona de `base` con `patch` ("_" en el patch = conservar). */
export function applyPatch(base: Grid, x: number, y: number, patch: Grid): Grid {
  const out = base.slice();
  patch.forEach((row, dy) => {
    const ty = y + dy;
    if (ty < 0 || ty >= out.length) return;
    const chars = out[ty].split("");
    for (let dx = 0; dx < row.length; dx++) {
      const c = row[dx];
      if (c === "_") continue;
      const tx = x + dx;
      if (tx >= 0 && tx < chars.length) chars[tx] = c;
    }
    out[ty] = chars.join("");
  });
  return out;
}

/** Reemplaza un carácter comodín por otro en todo el grid. */
export function replaceChar(grid: Grid, from: string, to: string): Grid {
  return grid.map((row) => row.split(from).join(to));
}

const cache = new Map<string, HTMLCanvasElement>();

export const cachedCanvas = (key: string) => cache.get(key);

/** Convierte un grid a un canvas 1:1 (cacheado por `key`). */
export function gridCanvas(key: string, grid: Grid, palette: Palette): HTMLCanvasElement {
  const hit = cache.get(key);
  if (hit) return hit;
  const h = grid.length;
  const w = Math.max(...grid.map((r) => r.length));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const color = palette[row[x]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  cache.set(key, c);
  return c;
}

/** Dibuja un canvas-sprite en coordenadas enteras, opcionalmente espejado. */
export function blit(
  ctx: CanvasRenderingContext2D,
  img: HTMLCanvasElement,
  x: number,
  y: number,
  flip = false,
) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (!flip) {
    ctx.drawImage(img, ix, iy);
    return;
  }
  ctx.save();
  ctx.translate(ix + img.width, iy);
  ctx.scale(-1, 1);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

// ---------- Primitivas de dibujo "pixel perfect" ----------

export function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Disco pixelado relleno (sin antialiasing). */
export function disc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string) {
  ctx.fillStyle = c;
  const rx = Math.round(cx);
  const ry = Math.round(cy);
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy) + 0.35);
    ctx.fillRect(rx - half, ry + dy, half * 2 + 1, 1);
  }
}

/** Elipse pixelada rellena. */
export function ellipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  c: string,
) {
  ctx.fillStyle = c;
  const x0 = Math.round(cx);
  const y0 = Math.round(cy);
  for (let dy = -ry; dy <= ry; dy++) {
    const half = Math.floor(rx * Math.sqrt(1 - (dy * dy) / (ry * ry)) + 0.35);
    ctx.fillRect(x0 - half, y0 + dy, half * 2 + 1, 1);
  }
}

/** Cielo en bandas (degradado escalonado típico del pixel art). */
export function skyBands(ctx: CanvasRenderingContext2D, W: number, H: number, colors: string[], until = H) {
  const band = Math.ceil(until / colors.length);
  colors.forEach((c, i) => rect(ctx, 0, i * band, W, band + 1, c));
  if (until < H) rect(ctx, 0, until, W, H - until, colors[colors.length - 1]);
}

/** Pseudo-aleatorio determinista (para que el mundo sea siempre igual). */
export function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

export const HEART: Grid = [".x.x.", "xxxxx", "xxxxx", ".xxx.", "..x.."];
export const HEART_SMALL: Grid = ["x.x", "xxx", ".x."];
