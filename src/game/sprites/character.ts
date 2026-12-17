import { applyPatch, cachedCanvas, gridCanvas, replaceChar, type Grid, type Palette } from "../pixel";

export type Expression = "neutral" | "happy" | "love" | "surprised" | "sad";

export const EXPRESSIONS: { id: Expression; label: string }[] = [
  { id: "neutral", label: "Normal" },
  { id: "happy", label: "Feliz" },
  { id: "love", label: "Enamorad@" },
  { id: "surprised", label: "Sorpresa" },
  { id: "sad", label: "Triste" },
];

/**
 * Definición genérica de un personaje en pixel art.
 *  - base: el cuerpo completo
 *  - face: parches por expresión que se pegan en (x, y)
 *  - blink: parche de ojos cerrados (para parpadear)
 *  - legs: frames de piernas [quieto, pasoA, pasoB]
 *  - tail: (opcional) animación secundaria, p.ej. la cola del perrito
 *
 * Cuando lleguen los diseños definitivos solo hay que cambiar estas
 * matrices; el motor del juego no cambia.
 */
export interface CharacterDef {
  id: string;
  palette: Palette;
  base: Grid;
  face: { x: number; y: number; patches: Partial<Record<Expression, Grid>> };
  blink?: { x: number; y: number; patch: Grid; on: Expression[] };
  legs: { y: number; frames: Grid[] };
  tail?: { x: number; y: number; frames: Grid[] };
}

export interface PoseOptions {
  expression?: Expression;
  blink?: boolean;
  legFrame?: number; // 0 quieto, 1 y 2 caminando
  tailFrame?: number;
}

export function characterFrame(def: CharacterDef, opts: PoseOptions = {}): HTMLCanvasElement {
  const expression = def.face.patches[opts.expression ?? "neutral"] ? opts.expression ?? "neutral" : "neutral";
  const blink = !!opts.blink && !!def.blink && def.blink.on.includes(expression);
  const mod = (n: number, m: number) => ((Math.floor(n) % m) + m) % m;
  const legFrame = mod(opts.legFrame ?? 0, def.legs.frames.length);
  const tailFrame = def.tail ? mod(opts.tailFrame ?? 0, def.tail.frames.length) : 0;
  const key = `${def.id}|${expression}|${blink ? 1 : 0}|${legFrame}|${tailFrame}`;

  const hit = cachedCanvas(key);
  if (hit) return hit;

  let grid = def.base;
  grid = applyPatch(grid, def.face.x, def.face.y, def.face.patches[expression]!);
  if (blink && def.blink) grid = applyPatch(grid, def.blink.x, def.blink.y, def.blink.patch);
  grid = applyPatch(grid, 0, def.legs.y, def.legs.frames[legFrame]);
  if (def.tail) grid = applyPatch(grid, def.tail.x, def.tail.y, def.tail.frames[tailFrame]);
  return gridCanvas(key, grid, def.palette);
}

/** Caras chibi compartidas (10x5). "|" = lateral (piel en él, pelo en ella). */
const FACE_TEMPLATES: Record<Expression, Grid> = {
  neutral: ["hssssssssh", "|sesssses|", "|sesssses|", "|rssssssr|", "|sssmmsss|"],
  happy: ["hssssssssh", "|sesssses|", "|esessese|", "|rssssssr|", "|ssmmmmss|"],
  love: ["hssssssssh", "|lslsslsl|", "|slssssls|", "|rssssssr|", "|ssmmmmss|"],
  surprised: ["hssssssssh", "|sesssses|", "|sesssses|", "|rssmmssr|", "|sssmmsss|"],
  sad: ["hssssssssh", "|sesssses|", "|sesssses|", "|stsmmsss|", "|ssmssmss|"],
};
const BLINK_TEMPLATE: Grid = ["|ssssssss|", "|eessssee|"];

export function makeFaces(side: string): Record<Expression, Grid> {
  const out = {} as Record<Expression, Grid>;
  (Object.keys(FACE_TEMPLATES) as Expression[]).forEach((k) => {
    out[k] = replaceChar(FACE_TEMPLATES[k], "|", side);
  });
  return out;
}

export function makeBlink(side: string): Grid {
  return replaceChar(BLINK_TEMPLATE, "|", side);
}
