import type { Memory } from "@/data/memories";
import { HEART, blit, disc, gridCanvas, rect } from "./pixel";
import type { Particles } from "./particles";
import { ambientProp, drawProp, makeProp, propBase, propHit, tapProp, type Prop } from "./props";
import { SCENES, type SceneId, type View } from "./scenes";
import { characterFrame, type CharacterDef, type Expression } from "./sprites/character";
import { DOG, HER, HER_SCRUBS, HIM, HIM_CRUTCHES } from "./sprites/couple";
import { drawCrutches, drawMoto } from "./rides";

// ------------------------------------------------------------ Mundo

export const SPACING = 180;
export const START_X = 100;

export interface Region {
  scene: SceneId;
  x0: number;
  x1: number;
}
export interface Marker {
  memory: Memory;
  x: number;
}
export interface World {
  width: number;
  regions: Region[];
  props: Prop[];
  markers: Marker[];
  endX: number;
}

export function createWorld(memories: Memory[]): World {
  const markers: Marker[] = memories.map((m, i) => ({ memory: m, x: START_X + i * SPACING }));
  const lastX = markers.length ? markers[markers.length - 1].x : START_X;
  const endX = lastX + 120;
  const width = endX + 90;
  const regions: Region[] = markers.length
    ? markers.map((mk, i) => ({
        scene: mk.memory.scene,
        x0: i === 0 ? -200 : mk.x - SPACING / 2,
        x1: i === markers.length - 1 ? width + 200 : mk.x + SPACING / 2,
      }))
    : [{ scene: "parque", x0: -200, x1: width + 200 }];

  const props: Prop[] = [];
  const offsets = [-66, -38, 40, 68];
  regions.forEach((r, i) => {
    const cx = markers[i]?.x ?? START_X;
    SCENES[r.scene].props.forEach((kind, k) => {
      const x = cx + offsets[k % offsets.length];
      if (x > 10 && x < width - 10) props.push(makeProp(kind, x, i * 97 + k * 13 + 1));
    });
  });
  // un par de flores extra al principio, para que siempre haya algo que tocar
  props.push(makeProp("flower", 22, 5), makeProp("flower", 30, 6));
  // algunos objetos (árbol, palmera) van detrás de los demás
  props.sort((a, b) => b.h - a.h);
  return { width, regions, props, markers, endX };
}

export function regionAt(world: World, x: number): number {
  const i = world.regions.findIndex((r) => x >= r.x0 && x < r.x1);
  return i < 0 ? 0 : i;
}

export function drawWorld(ctx: CanvasRenderingContext2D, world: World, v: View, near: Marker | null) {
  // fondo con transición suave entre escenarios
  const center = v.camX + v.W / 2;
  const ri = regionAt(world, center);
  const r = world.regions[ri];
  SCENES[r.scene].backdrop(ctx, v);
  const FADE = 50;
  const toNext = r.x1 - center;
  const fromPrev = center - r.x0;
  let other: Region | undefined;
  let alpha = 0;
  if (toNext < FADE && world.regions[ri + 1]) {
    other = world.regions[ri + 1];
    alpha = 0.5 * (1 - toNext / FADE);
  } else if (fromPrev < FADE && world.regions[ri - 1]) {
    other = world.regions[ri - 1];
    alpha = 0.5 * (1 - fromPrev / FADE);
  }
  if (other && other.scene !== r.scene && alpha > 0.01) {
    ctx.globalAlpha = alpha;
    SCENES[other.scene].backdrop(ctx, v);
    ctx.globalAlpha = 1;
  }

  // suelo por región
  for (const reg of world.regions) {
    const x0 = Math.max(0, reg.x0 - v.camX);
    const x1 = Math.min(v.W, reg.x1 - v.camX);
    if (x1 > x0) SCENES[reg.scene].ground(ctx, v, x0, x1);
  }

  for (const p of world.props) {
    if (Math.abs(p.x - center) < v.W / 2 + 40) drawProp(ctx, p, v);
  }
  for (const m of world.markers) {
    if (Math.abs(m.x - center) < v.W / 2 + 20) drawMarker(ctx, m, v, near === m);
  }
  drawEndHeart(ctx, world.endX, v);
}

const signHeart = () => gridCanvas("sign-heart", HEART, { x: "#e0435a" });

function drawMarker(ctx: CanvasRenderingContext2D, m: Marker, v: View, isNear: boolean) {
  const sx = Math.round(m.x - v.camX);
  const gy = propBase(v);
  const pulse = Math.sin(v.t * 4);
  if (isNear) {
    ctx.globalAlpha = 0.25 + pulse * 0.1;
    disc(ctx, sx, gy - 16, 13, "#fff2b0");
    ctx.globalAlpha = 1;
  }
  rect(ctx, sx - 1, gy - 14, 3, 14, "#6b4226");
  rect(ctx, sx - 8, gy - 24, 17, 11, "#2b1d2e");
  rect(ctx, sx - 7, gy - 23, 15, 9, "#d9a066");
  rect(ctx, sx - 7, gy - 23, 15, 1, "#f0c088");
  blit(ctx, signHeart(), sx - 2, gy - 21 + (isNear && pulse > 0 ? -1 : 0));
  if (isNear) {
    const by = gy - 34 + Math.round(pulse * 1.5);
    rect(ctx, sx - 1, by, 3, 6, "#ffd84a");
    rect(ctx, sx - 1, by + 7, 3, 2, "#ffd84a");
  }
}

const BIG_HEART_GRID = [
  ".kk...kk.",
  "kwlk.kllk",
  "klllklllk",
  "klllllllk",
  ".klllllk.",
  "..klllk..",
  "...klk...",
  "....k....",
];
const bigHeart = () => gridCanvas("big-heart", BIG_HEART_GRID, { k: "#2b1d2e", l: "#ff5d7a", w: "#ffffff" });

function drawEndHeart(ctx: CanvasRenderingContext2D, x: number, v: View) {
  const sx = Math.round(x - v.camX);
  if (sx < -20 || sx > v.W + 20) return;
  const y = propBase(v) - 26 + Math.round(Math.sin(v.t * 2) * 2);
  ctx.save();
  ctx.translate(sx - 9, y);
  ctx.scale(2, 2);
  ctx.drawImage(bigHeart(), 0, 0);
  ctx.restore();
}

export type TapResult =
  | { type: "marker"; marker: Marker }
  | { type: "actor"; who: "him" | "her" | "dog" }
  | { type: "end" }
  | { type: "prop" }
  | { type: "sky" };

export function tapWorld(
  world: World,
  party: Party,
  parts: Particles,
  v: View,
  wx: number,
  y: number,
): TapResult {
  const who = partyHit(party, v, wx, y);
  if (who) return { type: "actor", who };
  const gy = propBase(v);
  for (const m of world.markers) {
    if (Math.abs(wx - m.x) < 10 && y > gy - 28 && y < gy + 3) return { type: "marker", marker: m };
  }
  if (Math.abs(wx - world.endX) < 14 && y > gy - 30 && y < gy - 6) {
    parts.burstHearts(world.endX, gy - 20, 10);
    return { type: "end" };
  }
  // los objetos más pequeños (delante) tienen prioridad
  for (let i = world.props.length - 1; i >= 0; i--) {
    const p = world.props[i];
    if (propHit(p, v, wx, y)) {
      tapProp(p, parts, v);
      return { type: "prop" };
    }
  }
  const reg = world.regions[regionAt(world, wx)];
  SCENES[reg.scene].skyTap(parts, wx, y, v);
  parts.sparkle(wx, y, 4, "#ffffff");
  return { type: "sky" };
}

/** Modo de la pareja según el recuerdo en el que estamos. */
export function partyModeAt(world: World, x: number): PartyMode {
  const m = world.markers[regionAt(world, x)]?.memory;
  return { outfit: m?.scene === "fisio" ? "fisio" : "normal", moto: m?.transport === "moto" };
}

export function ambientWorld(world: World, parts: Particles, v: View, dt: number) {
  const center = v.camX + v.W / 2;
  const reg = world.regions[regionAt(world, center)];
  SCENES[reg.scene].ambient?.(parts, v, dt);
  for (const p of world.props) if (Math.abs(p.x - center) < v.W) ambientProp(p, parts, v, dt);
}

// ------------------------------------------------------------ Personajes

export interface Actor {
  base: Expression;
  expr: Expression;
  until: number;
  blinkOffset: number;
}

export function makeActor(base: Expression = "neutral"): Actor {
  return { base, expr: base, until: 0, blinkOffset: Math.random() * 3 };
}

export function setExpression(a: Actor, expr: Expression, t: number, duration = 1.8) {
  a.expr = expr;
  a.until = t + duration;
}

export function currentExpression(a: Actor, t: number): Expression {
  return t < a.until ? a.expr : a.base;
}

function isBlinking(a: Actor, t: number) {
  return (t + a.blinkOffset) % 3.4 < 0.14;
}

export function drawActor(
  ctx: CanvasRenderingContext2D,
  def: CharacterDef,
  a: Actor,
  x: number,
  feetY: number,
  t: number,
  opts: { walking?: boolean; flip?: boolean; hop?: number; noShadow?: boolean } = {},
) {
  const step = Math.floor(t * 8) % 4;
  const legFrame = opts.walking ? [1, 0, 2, 0][step] : 0;
  const bob = opts.walking && (step === 1 || step === 3) ? -1 : 0;
  const tailFrame = Math.floor(t * (opts.walking ? 10 : 4)) % 2;
  const img = characterFrame(def, {
    expression: currentExpression(a, t),
    blink: isBlinking(a, t),
    legFrame,
    tailFrame,
  });
  if (!opts.noShadow) {
    ctx.globalAlpha = 0.25;
    rect(ctx, Math.round(x) + 3, feetY + 1, img.width - 6, 1, "#000000");
    ctx.globalAlpha = 1;
  }
  blit(ctx, img, x, feetY - img.height + 1 + bob - (opts.hop ?? 0), opts.flip);
}

export interface PartyMode {
  /** "fisio": él en muletas y ella con su uniforme (el día del reencuentro) */
  outfit: "normal" | "fisio";
  /** vamos en moto */
  moto: boolean;
}

export interface Party {
  x: number;
  facing: 1 | -1;
  moving: boolean;
  dogX: number;
  dogFacing: 1 | -1;
  dogHopUntil: number;
  mode: PartyMode;
  him: Actor;
  her: Actor;
  dog: Actor;
}

export function makeParty(x: number): Party {
  return {
    x,
    facing: 1,
    moving: false,
    dogX: x - 28,
    dogFacing: 1,
    dogHopUntil: 0,
    mode: { outfit: "normal", moto: false },
    him: makeActor(),
    her: makeActor(),
    dog: makeActor("happy"),
  };
}

const dogGap = (p: Party) => (p.mode.moto ? 32 : 28);

export function updateParty(p: Party, dir: -1 | 0 | 1, dt: number, minX: number, maxX: number) {
  const SPEED = p.mode.moto ? 95 : p.mode.outfit === "fisio" ? 35 : 55;
  p.moving = dir !== 0;
  if (dir !== 0) {
    p.facing = dir;
    p.x = Math.max(minX, Math.min(maxX, p.x + dir * SPEED * dt));
  }
  const target = p.x - p.facing * dogGap(p);
  const diff = target - p.dogX;
  if (Math.abs(diff) > 1) {
    p.dogX += diff * Math.min(1, dt * 3.5);
    p.dogFacing = diff > 0 ? 1 : -1;
  } else if (!p.moving) {
    p.dogFacing = p.x > p.dogX ? 1 : -1;
  }
}

/** Dónde se dibuja cada uno (borde izquierdo del sprite y línea de los pies). */
export function partyLayout(p: Party, groundY: number) {
  if (p.mode.moto) {
    const d = p.facing;
    return {
      him: { x: p.x + d * 3 - 7, feet: groundY - 5 },
      her: { x: p.x - d * 7 - 7, feet: groundY - 4 },
    };
  }
  return { him: { x: p.x - 16, feet: groundY }, her: { x: p.x + 2, feet: groundY } };
}

export function drawParty(ctx: CanvasRenderingContext2D, p: Party, v: View) {
  const hopT = p.dogHopUntil - v.t;
  const hop = hopT > 0 ? Math.round(Math.sin((1 - hopT / 0.5) * Math.PI) * 6) : 0;
  const dogWalking = Math.abs(p.x - p.facing * dogGap(p) - p.dogX) > 2;
  const back = p.dogFacing === 1;
  const L = partyLayout(p, v.groundY);
  const fisio = p.mode.outfit === "fisio";
  const himDef = fisio ? HIM_CRUTCHES : HIM;
  const herDef = fisio ? HER_SCRUBS : HER;

  const drawDog = () =>
    drawActor(ctx, DOG, p.dog, p.dogX - v.camX - 9, v.groundY, v.t, { walking: dogWalking, hop });
  if (back) drawDog();

  if (p.mode.moto) {
    drawActor(ctx, herDef, p.her, L.her.x - v.camX, L.her.feet, v.t + 0.07, { noShadow: true });
    drawActor(ctx, himDef, p.him, L.him.x - v.camX, L.him.feet, v.t, { noShadow: true });
    drawMoto(ctx, p.x - v.camX, v.groundY, v.t, p.moving, p.facing);
  } else {
    // con muletas: va a saltitos y las muletas se balancean
    const step = Math.floor(v.t * 5) % 2;
    drawActor(ctx, himDef, p.him, L.him.x - v.camX, L.him.feet, v.t, {
      walking: p.moving && !fisio,
      hop: fisio && p.moving ? step : 0,
    });
    if (fisio) drawCrutches(ctx, L.him.x - v.camX, L.him.feet, p.moving ? (step ? 1 : -1) * p.facing : 0);
    drawActor(ctx, herDef, p.her, L.her.x - v.camX, L.her.feet, v.t + 0.07, { walking: p.moving });
  }
  if (!back) drawDog();
}

export function partyHit(p: Party, v: View, wx: number, y: number): "him" | "her" | "dog" | null {
  const gy = v.groundY;
  const L = partyLayout(p, gy);
  if (Math.abs(wx - p.dogX) <= 9 && y >= gy - 17 && y <= gy + 2) return "dog";
  const inside = (b: { x: number; feet: number }) => wx >= b.x && wx <= b.x + 14 && y >= b.feet - 26 && y <= b.feet + 1;
  // el que va adelante se dibuja encima, así que se revisa primero
  if (p.mode.moto) return inside(L.him) ? "him" : inside(L.her) ? "her" : null;
  return inside(L.her) ? "her" : inside(L.him) ? "him" : null;
}

/** Reacción estándar al tocar a un personaje. */
export function pokeActor(p: Party, who: "him" | "her" | "dog", parts: Particles, v: View) {
  const gy = v.groundY;
  if (who === "dog") {
    p.dogHopUntil = v.t + 0.5;
    setExpression(p.dog, "love", v.t);
    parts.spawn("bubble", p.dogX + 8, gy - 22, { vy: -6, life: 1.2 });
    return;
  }
  const actor = who === "him" ? p.him : p.her;
  const options: Expression[] = ["happy", "love", "surprised"];
  setExpression(actor, options[Math.floor(Math.random() * options.length)], v.t);
  const L = partyLayout(p, gy);
  const b = who === "him" ? L.him : L.her;
  parts.burstHearts(b.x + 7, b.feet - 28, 4);
}
