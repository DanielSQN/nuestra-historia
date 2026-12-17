import { blit, disc, ellipse, gridCanvas, rect, seeded, type Grid } from "./pixel";
import type { Particles } from "./particles";
import type { View } from "./scenes";

/** Objeto interactivo del escenario (árbol, flor, farola...). */
export interface Prop {
  kind: string;
  x: number; // centro en coordenadas de mundo
  seed: number;
  w: number;
  h: number;
  state: { a: number; b: number; until: number };
}

const SIZES: Record<string, [number, number]> = {
  tree: [26, 38],
  flower: [7, 10],
  bench: [20, 10],
  palm: [24, 40],
  umbrella: [22, 26],
  shell: [7, 5],
  building: [40, 60],
  lamp: [8, 34],
  pine: [20, 34],
  campfire: [14, 14],
  xmasTree: [16, 26],
  bars: [36, 18],
  ball: [14, 14],
  stretcher: [32, 14],
  skeleton: [14, 30],
  frailejon: [12, 18],
  cow: [20, 14],
  snowman: [14, 26],
  gifts: [20, 12],
};

export function makeProp(kind: string, x: number, seed: number): Prop {
  const [w, h] = SIZES[kind] ?? [10, 10];
  const r = seeded(seed);
  return { kind, x, seed, w, h, state: { a: Math.floor(r() * 4), b: r() > 0.5 ? 1 : 0, until: 0 } };
}

export const propBase = (v: View) => v.groundY - 6;

export function propHit(p: Prop, v: View, wx: number, y: number) {
  const base = propBase(v);
  return Math.abs(wx - p.x) <= p.w / 2 + 2 && y >= base - p.h - 2 && y <= base + 3;
}

const SHELL: Grid = ["..x..", ".xyx.", "xyxyx", "xxxxx"];

export function drawProp(ctx: CanvasRenderingContext2D, p: Prop, v: View) {
  const sx = Math.round(p.x - v.camX);
  const gy = propBase(v);
  const active = p.state.until > v.t;
  const shake = active ? Math.round(Math.sin(v.t * 40)) : 0;
  const r = seeded(p.seed);

  switch (p.kind) {
    case "tree": {
      rect(ctx, sx - 3, gy - 16, 6, 16, "#6b4226");
      rect(ctx, sx - 3, gy - 16, 2, 16, "#8a5a36");
      rect(ctx, sx - 5, gy - 1, 10, 1, "#4a2e1a");
      const cx = sx + shake;
      const cy = gy - 26;
      disc(ctx, cx, cy, 13, "#2f6b34");
      disc(ctx, cx - 6, cy + 3, 9, "#2f6b34");
      disc(ctx, cx + 6, cy + 3, 9, "#2f6b34");
      disc(ctx, cx, cy, 12, "#3f8a43");
      disc(ctx, cx - 6, cy + 3, 8, "#3f8a43");
      disc(ctx, cx + 6, cy + 3, 8, "#3f8a43");
      disc(ctx, cx - 3, cy - 4, 6, "#57a85a");
      // frutitas
      for (let i = 0; i < 5; i++) rect(ctx, cx - 9 + Math.round(r() * 18), cy - 6 + Math.round(r() * 12), 2, 2, "#e0435a");
      break;
    }
    case "flower": {
      const bloom = p.state.b === 1;
      const colors = ["#ff7eb6", "#ffd84a", "#ffffff", "#b58cff"];
      const c = colors[p.state.a % colors.length];
      const sway = Math.round(Math.sin(v.t * 2 + p.seed) * 0.6);
      rect(ctx, sx, gy - 6, 1, 6, "#3f8a43");
      rect(ctx, sx + 1, gy - 3, 2, 1, "#57a85a");
      if (bloom) {
        rect(ctx, sx - 2 + sway, gy - 9, 5, 3, c);
        rect(ctx, sx - 1 + sway, gy - 10, 3, 5, c);
        rect(ctx, sx + sway, gy - 8, 1, 1, "#ffb000");
      } else {
        rect(ctx, sx - 1 + sway, gy - 8, 3, 2, "#57a85a");
        rect(ctx, sx + sway, gy - 9, 1, 1, c);
      }
      break;
    }
    case "bench": {
      rect(ctx, sx - 10, gy - 8, 20, 2, "#a8693a");
      rect(ctx, sx - 10, gy - 5, 20, 2, "#8a5a36");
      rect(ctx, sx - 9, gy - 3, 2, 3, "#3b3b4a");
      rect(ctx, sx + 7, gy - 3, 2, 3, "#3b3b4a");
      rect(ctx, sx - 10, gy - 11, 20, 2, "#a8693a");
      break;
    }
    case "palm": {
      for (let i = 0; i < 30; i++) {
        const x = sx + Math.round(Math.sin(i / 10) * 4);
        rect(ctx, x - 2, gy - i, 4, 1, i % 4 === 0 ? "#8a5a36" : "#a8763f");
      }
      const tx = sx + Math.round(Math.sin(3) * 4) + shake;
      const ty = gy - 31;
      const fronds = [
        [-1, -0.3],
        [1, -0.3],
        [-1, 0.4],
        [1, 0.4],
        [0, -1],
      ];
      for (const [dx, dy] of fronds) {
        for (let k = 0; k < 12; k++) {
          const x = tx + Math.round(dx * k);
          const y = ty + Math.round(dy * k + (k * k) / 18);
          rect(ctx, x, y, 2, 2, k % 3 ? "#3f9a4a" : "#2f7a3a");
        }
      }
      if (p.state.a > 0) {
        disc(ctx, tx - 1, ty + 3, 2, "#6b4226");
        disc(ctx, tx + 2, ty + 3, 2, "#6b4226");
      }
      break;
    }
    case "umbrella": {
      const palettes = [
        ["#ff5d7a", "#ffffff"],
        ["#4a7bd1", "#ffd84a"],
        ["#3fbf8a", "#ffffff"],
        ["#b58cff", "#ffe9f2"],
      ];
      const [c1, c2] = palettes[p.state.a % palettes.length];
      const spin = active ? Math.floor(v.t * 20) : 0;
      rect(ctx, sx, gy - 22, 1, 22, "#5a4a3a");
      for (let y = 0; y < 8; y++) {
        const w = Math.round(Math.sqrt(1 - ((7 - y) / 8) ** 2) * 11);
        for (let x = -w; x <= w; x++) {
          const stripe = Math.floor((x + 12 + spin) / 4) % 2 === 0;
          rect(ctx, sx + x, gy - 30 + y, 1, 1, stripe ? c1 : c2);
        }
      }
      // toalla
      rect(ctx, sx + 2, gy, 14, 3, c1);
      rect(ctx, sx + 2, gy + 1, 14, 1, c2);
      break;
    }
    case "shell": {
      const img = gridCanvas("shell" + p.state.a, SHELL, {
        x: p.state.a % 2 ? "#ffb3c7" : "#ffd9a0",
        y: "#ffffff",
      });
      blit(ctx, img, sx - 2, gy + 2 - (active ? 2 : 0), p.state.b === 1);
      break;
    }
    case "building": {
      const walls = ["#7a4a6b", "#4a5a8a", "#8a5a4a", "#5a7a6a"];
      const wall = walls[p.seed % walls.length];
      const h = 50 + (p.seed % 3) * 6;
      rect(ctx, sx - 20, gy - h, 40, h, wall);
      rect(ctx, sx - 21, gy - h - 2, 42, 2, "#2b1d2e");
      // ventanas
      const lit = p.state.a;
      let n = 0;
      for (let wy = gy - h + 5; wy < gy - 22; wy += 9) {
        for (let wx = sx - 16; wx < sx + 16; wx += 9) {
          const on = ((lit >> n) & 1) === 1;
          rect(ctx, wx, wy, 6, 6, "#2b1d2e");
          rect(ctx, wx + 1, wy + 1, 4, 4, on ? "#ffd46b" : "#3a3a5a");
          if (on) rect(ctx, wx + 1, wy + 1, 2, 1, "#fff2b8");
          n++;
        }
      }
      // café con toldo
      for (let x = -20; x < 20; x++) rect(ctx, sx + x, gy - 20, 1, 4, Math.floor((x + 20) / 4) % 2 ? "#ffffff" : "#e0435a");
      rect(ctx, sx - 6, gy - 14, 12, 14, "#2b1d2e");
      rect(ctx, sx - 5, gy - 13, 10, 13, "#a8693a");
      rect(ctx, sx + 2, gy - 7, 1, 1, "#ffd46b");
      rect(ctx, sx - 18, gy - 13, 10, 8, "#ffd46b");
      rect(ctx, sx + 8, gy - 13, 10, 8, "#ffd46b");
      break;
    }
    case "lamp": {
      const on = p.state.b === 1;
      if (on) {
        ctx.globalAlpha = 0.18 + Math.sin(v.t * 3) * 0.03;
        disc(ctx, sx, gy - 31, 10, "#ffe9a0");
        ctx.globalAlpha = 0.12;
        ellipse(ctx, sx, gy + 1, 12, 3, "#ffe9a0");
        ctx.globalAlpha = 1;
      }
      rect(ctx, sx - 1, gy - 30, 2, 30, "#3b3b4a");
      rect(ctx, sx - 3, gy - 2, 6, 2, "#3b3b4a");
      rect(ctx, sx - 3, gy - 34, 6, 4, "#3b3b4a");
      rect(ctx, sx - 2, gy - 33, 4, 2, on ? "#ffe9a0" : "#6a6a7a");
      break;
    }
    case "pine": {
      rect(ctx, sx - 2, gy - 6, 4, 6, "#6b4226");
      const tiers = 3;
      for (let t = 0; t < tiers; t++) {
        const top = gy - 32 + t * 8;
        for (let y = 0; y < 12; y++) {
          const w = Math.round(3 + y * (0.6 + t * 0.15));
          rect(ctx, sx - w + (t === 0 ? shake : 0), top + y, w * 2 + 1, 1, y < 3 ? "#ffffff" : y % 4 === 0 ? "#2f5a4a" : "#3f7a5a");
        }
      }
      break;
    }
    case "xmasTree":
      drawXmasTree(ctx, p, v, sx, gy, shake);
      break;
    case "bars": {
      // barras paralelas de rehabilitación
      for (const dx of [-17, 16]) {
        rect(ctx, sx + dx, gy - 14, 2, 14, "#8a8fa6");
        rect(ctx, sx + dx - 1, gy - 1, 4, 1, "#5a5e78");
      }
      for (const y of [gy - 15, gy - 12]) {
        rect(ctx, sx - 18, y, 37, 2, "#c9ced9");
        rect(ctx, sx - 18, y, 37, 1, "#eef1f6");
      }
      rect(ctx, sx - 16, gy - 1, 33, 1, "#4fb3a5");
      break;
    }
    case "ball": {
      const colors = ["#ff8fb8", "#7cc8ff", "#b58cff", "#7fd174"];
      const c = colors[p.state.a % colors.length];
      const t0 = p.state.until - v.t;
      const hop = t0 > 0 ? Math.round(Math.abs(Math.sin(t0 * 9)) * 8 * t0) : 0;
      ctx.globalAlpha = 0.2;
      ellipse(ctx, sx, gy, 6, 1, "#000000");
      ctx.globalAlpha = 1;
      disc(ctx, sx, gy - 6 - hop, 6, "#2b1d2e");
      disc(ctx, sx, gy - 6 - hop, 5, c);
      disc(ctx, sx - 2, gy - 8 - hop, 2, "#ffffff");
      break;
    }
    case "stretcher": {
      // camilla con su papel y almohada
      rect(ctx, sx - 14, gy - 8, 2, 8, "#8a8fa6");
      rect(ctx, sx + 12, gy - 8, 2, 8, "#8a8fa6");
      rect(ctx, sx - 16, gy - 12, 32, 5, "#2b1d2e");
      rect(ctx, sx - 15, gy - 11, 30, 3, "#4fb3a5");
      rect(ctx, sx - 15, gy - 11, 30, 1, "#7fd1c4");
      rect(ctx, sx - 8, gy - 12, 18, 1, "#ffffff");
      rect(ctx, sx + 8, gy - 14, 7, 3, "#ffffff");
      break;
    }
    case "skeleton": {
      const wig = active ? Math.round(Math.sin(v.t * 30)) : 0;
      const y0 = gy - 28;
      rect(ctx, sx, y0 + 8, 1, 20, "#8a8fa6");
      rect(ctx, sx - 4, gy - 1, 9, 1, "#5a5e78");
      disc(ctx, sx + wig, y0 + 3, 3, "#f4f1e8");
      rect(ctx, sx - 1 + wig, y0 + 2, 1, 2, "#2b1d2e");
      rect(ctx, sx + 1 + wig, y0 + 2, 1, 2, "#2b1d2e");
      rect(ctx, sx - 1 + wig, y0 + 6 + (active ? 1 : 0), 3, 1, "#f4f1e8");
      rect(ctx, sx, y0 + 7, 1, 10, "#f4f1e8");
      for (let i = 0; i < 3; i++) rect(ctx, sx - 3, y0 + 9 + i * 2, 7, 1, "#f4f1e8");
      rect(ctx, sx - 4, y0 + 8, 1, 7 - wig, "#f4f1e8");
      rect(ctx, sx + 4, y0 + 8 - (active ? 3 : 0), 1, 7, "#f4f1e8");
      rect(ctx, sx - 2, y0 + 17, 5, 2, "#f4f1e8");
      rect(ctx, sx - 2, y0 + 19, 1, 8, "#f4f1e8");
      rect(ctx, sx + 2, y0 + 19, 1, 8, "#f4f1e8");
      break;
    }
    case "frailejon": {
      // planta típica del páramo
      const bloom = p.state.b === 1;
      rect(ctx, sx - 1, gy - 10, 3, 10, "#6b5a4a");
      rect(ctx, sx - 1, gy - 10, 1, 10, "#8a7766");
      ellipse(ctx, sx, gy - 12, 5, 3, "#8fa67a");
      ellipse(ctx, sx, gy - 13, 4, 2, "#b6c9a0");
      for (const dx of [-5, -3, 3, 5]) rect(ctx, sx + dx, gy - 11 + Math.abs(dx) / 2, 1, 2, "#cfdcbf");
      if (bloom) {
        for (const dx of [-3, 0, 3]) {
          rect(ctx, sx + dx, gy - 18, 1, 4, "#8fa67a");
          rect(ctx, sx + dx - 1, gy - 19, 3, 2, "#f7d870");
        }
      }
      break;
    }
    case "cow": {
      const hop = active ? 2 : 0;
      const chew = Math.floor(v.t * 3) % 2;
      const y = gy - 11 - hop;
      rect(ctx, sx - 8, y + 2, 14, 6, "#2b1d2e");
      rect(ctx, sx - 7, y + 3, 12, 4, "#ffffff");
      rect(ctx, sx - 5, y + 3, 3, 2, "#2b1d2e");
      rect(ctx, sx + 1, y + 5, 3, 2, "#2b1d2e");
      for (const dx of [-7, -4, 2, 4]) rect(ctx, sx + dx, y + 8, 1, 3 + hop, "#2b1d2e");
      rect(ctx, sx - 9, y + 3, 1, 4, "#2b1d2e");
      // cabeza
      rect(ctx, sx + 5, y, 6, 6, "#2b1d2e");
      rect(ctx, sx + 6, y + 1, 4, 4, "#ffffff");
      rect(ctx, sx + 7, y + 4 + chew, 4, 2, "#f2a3b0");
      rect(ctx, sx + 8, y + 2, 1, 1, "#2b1d2e");
      rect(ctx, sx + 5, y - 1, 1, 1, "#e8d2b0");
      rect(ctx, sx + 10, y - 1, 1, 1, "#e8d2b0");
      break;
    }
    case "snowman": {
      const hop = active ? Math.round(Math.sin((p.state.until - v.t) * Math.PI * 2) * 4) : 0;
      disc(ctx, sx, gy - 6, 6, "#cfd8ea");
      disc(ctx, sx, gy - 6, 5, "#ffffff");
      disc(ctx, sx, gy - 15, 4, "#cfd8ea");
      disc(ctx, sx, gy - 15, 3, "#ffffff");
      disc(ctx, sx, gy - 21, 3, "#ffffff");
      // botones y bufanda
      rect(ctx, sx, gy - 16, 1, 1, "#2b1d2e");
      rect(ctx, sx, gy - 13, 1, 1, "#2b1d2e");
      const scarf = ["#e0435a", "#7cc8ff", "#ff8fb0", "#7fd174"][p.state.a % 4];
      rect(ctx, sx - 3, gy - 19, 7, 1, scarf);
      rect(ctx, sx + 2, gy - 18, 1, 3, scarf);
      // cara
      rect(ctx, sx - 1, gy - 22, 1, 1, "#2b1d2e");
      rect(ctx, sx + 1, gy - 22, 1, 1, "#2b1d2e");
      rect(ctx, sx, gy - 21, 2, 1, "#ff8a3a");
      // brazos de ramita
      rect(ctx, sx - 7, gy - 16, 3, 1, "#6b4226");
      rect(ctx, sx - 8, gy - 17, 1, 1, "#6b4226");
      rect(ctx, sx + 5, gy - 16, 3, 1, "#6b4226");
      rect(ctx, sx + 8, gy - 17, 1, 1, "#6b4226");
      // sombrero (salta al tocarlo)
      rect(ctx, sx - 3, gy - 25 - hop, 7, 1, "#1a1427");
      rect(ctx, sx - 2, gy - 29 - hop, 5, 4, "#1a1427");
      rect(ctx, sx - 2, gy - 26 - hop, 5, 1, "#e0435a");
      break;
    }
    case "gifts": {
      const sets = [
        ["#e0435a", "#f7d870"],
        ["#4a7bd1", "#ffffff"],
        ["#3fbf8a", "#e0435a"],
        ["#b58cff", "#f7d870"],
      ];
      const boxes = [
        { dx: -8, w: 8, h: 7 },
        { dx: 0, w: 7, h: 10 },
        { dx: 6, w: 6, h: 5 },
      ];
      boxes.forEach((b, k) => {
        const [c, rib] = sets[(k + p.state.a) % sets.length];
        const x = sx + b.dx;
        const lid = active && k === 1 ? 3 : 0;
        rect(ctx, x, gy - b.h, b.w, b.h, c);
        rect(ctx, x, gy - b.h, 1, b.h, "#00000033");
        rect(ctx, x + Math.floor(b.w / 2), gy - b.h, 1, b.h, rib);
        // tapa
        rect(ctx, x - 1, gy - b.h - 2 - lid, b.w + 2, 2, c);
        rect(ctx, x + Math.floor(b.w / 2), gy - b.h - 2 - lid, 1, 2, rib);
        rect(ctx, x + Math.floor(b.w / 2) - 1, gy - b.h - 3 - lid, 1, 1, rib);
        rect(ctx, x + Math.floor(b.w / 2) + 1, gy - b.h - 3 - lid, 1, 1, rib);
      });
      break;
    }
    case "campfire": {
      const boost = active ? 1.6 : 1;
      rect(ctx, sx - 6, gy - 2, 12, 2, "#6b4226");
      rect(ctx, sx - 4, gy - 3, 8, 1, "#8a5a36");
      for (let i = 0; i < 6; i++) {
        const fh = Math.round((4 + Math.abs(Math.sin(v.t * 9 + i * 1.7)) * 6) * boost);
        const fx = sx - 3 + i;
        rect(ctx, fx, gy - 3 - fh, 1, fh, i % 2 ? "#ff8a3a" : "#ffb83a");
        rect(ctx, fx, gy - 3 - Math.round(fh / 2), 1, Math.round(fh / 2), "#ffe26a");
      }
      ctx.globalAlpha = 0.15;
      disc(ctx, sx, gy - 6, 12, "#ffb83a");
      ctx.globalAlpha = 1;
      break;
    }
  }
}

const ORNAMENTS = ["#e0435a", "#7cc8ff", "#f7d870", "#ff8fb0", "#ffffff"];

function drawXmasTree(ctx: CanvasRenderingContext2D, p: Prop, v: View, sx: number, gy: number, shake: number) {
  rect(ctx, sx - 2, gy - 4, 4, 4, "#613f2d");
  // tres pisos, como en el diseño
  const tiers = [
    { top: gy - 25, rows: 7, w0: 1 },
    { top: gy - 19, rows: 8, w0: 2 },
    { top: gy - 12, rows: 8, w0: 3 },
  ];
  tiers.forEach((t, k) => {
    for (let y = 0; y < t.rows; y++) {
      const w = t.w0 + Math.round(y * 0.75);
      const x = sx - w + (k === 0 ? shake : 0);
      rect(ctx, x, t.top + y, w * 2 + 1, 1, "#366b4b");
      rect(ctx, x, t.top + y, 1, 1, "#2a5a3e");
      rect(ctx, x + w * 2, t.top + y, 1, 1, "#2a5a3e");
    }
  });
  // esferitas que titilan
  const r = seeded(p.seed * 7 + 1);
  for (let i = 0; i < 6; i++) {
    const oy = gy - 22 + Math.round(r() * 17);
    const spread = Math.max(1, Math.round((oy - (gy - 25)) * 0.55));
    const ox = sx + Math.round((r() * 2 - 1) * spread);
    const c = ORNAMENTS[(i + p.state.a) % ORNAMENTS.length];
    const on = Math.sin(v.t * 3 + i * 2 + p.seed) > -0.6;
    rect(ctx, ox, oy, 1, 1, on ? c : "#2a5a3e");
  }
  // estrella
  rect(ctx, sx, gy - 27, 1, 1, "#f7d870");
  if (Math.sin(v.t * 4 + p.seed) > 0) {
    rect(ctx, sx - 1, gy - 26, 3, 1, "#f7d870");
    rect(ctx, sx, gy - 28, 1, 1, "#fff6c8");
  }
}

/** Reacción al tocar un objeto. */
export function tapProp(p: Prop, parts: Particles, v: View) {
  const gy = propBase(v);
  p.state.until = v.t + 0.5;
  switch (p.kind) {
    case "tree":
      for (let i = 0; i < 8; i++) {
        parts.spawn("leaf", p.x + (Math.random() - 0.5) * 22, gy - 26 + (Math.random() - 0.5) * 14, {
          vy: 10 + Math.random() * 10,
          life: 2.5,
          color: i % 3 ? "#57a85a" : "#e0435a",
        });
      }
      if (Math.random() < 0.5) parts.spawn("bird", p.x, gy - 34, { vx: 34, vy: -18, life: 4, color: "#2b1d2e" });
      break;
    case "flower":
      p.state.b = p.state.b ? 0 : 1;
      if (p.state.b) {
        parts.sparkle(p.x, gy - 8, 6, "#fff6b0");
        parts.spawn("butterfly", p.x, gy - 10, { vy: -8, life: 5, color: "#ff8fc8" });
      } else {
        p.state.a++;
        for (let i = 0; i < 5; i++) parts.spawn("petal", p.x, gy - 8, { vy: -5 + Math.random() * 10, vx: (Math.random() - 0.5) * 20, life: 1.5, color: "#ff9ec7" });
      }
      break;
    case "bench":
      parts.burstHearts(p.x, gy - 12, 4);
      break;
    case "palm":
      p.state.until = v.t + 0.6;
      if (p.state.a > 0) {
        p.state.a--;
        parts.spawn("coconut", p.x + 1, gy - 28, { vx: 14 - Math.random() * 28, vy: -10, gravity: 220, life: 3, floor: gy + 4 });
      } else {
        p.state.a = 2;
        parts.sparkle(p.x, gy - 30, 5, "#bff7a8");
      }
      break;
    case "umbrella":
      p.state.a++;
      p.state.until = v.t + 0.4;
      break;
    case "shell":
      p.state.b = p.state.b ? 0 : 1;
      p.state.a++;
      parts.sparkle(p.x, gy, 6, "#ffffff");
      break;
    case "building": {
      const before = p.state.a;
      p.state.a = Math.floor(Math.random() * 1024) | (Math.random() < 0.3 ? 1023 : 0);
      if (p.state.a === before) p.state.a = before ^ 0b101010101;
      parts.burstHearts(p.x, gy - 24, 3);
      break;
    }
    case "lamp":
      p.state.b = p.state.b ? 0 : 1;
      if (p.state.b) parts.sparkle(p.x, gy - 32, 6, "#ffe9a0");
      break;
    case "pine":
      for (let i = 0; i < 16; i++) {
        parts.spawn("snow", p.x + (Math.random() - 0.5) * 18, gy - 30 + Math.random() * 22, {
          vy: 12 + Math.random() * 12,
          life: 1.8,
          color: "#ffffff",
        });
      }
      break;
    case "snowman":
      p.state.until = v.t + 0.5;
      p.state.a++;
      parts.burstHearts(p.x, gy - 28, 3);
      for (let i = 0; i < 8; i++) {
        parts.spawn("snow", p.x + (Math.random() - 0.5) * 12, gy - 4, {
          vx: (Math.random() - 0.5) * 30,
          vy: -15 - Math.random() * 15,
          gravity: 60,
          life: 1.2,
          color: "#ffffff",
        });
      }
      break;
    case "gifts":
      p.state.until = v.t + 0.8;
      p.state.a++;
      parts.sparkle(p.x + 3, gy - 14, 8, "#f7d870");
      parts.burstHearts(p.x + 3, gy - 14, 5);
      break;
    case "bars":
      parts.sparkle(p.x, gy - 15, 8, "#ffffff");
      parts.burstHearts(p.x, gy - 18, 3);
      break;
    case "ball":
      p.state.until = v.t + 1;
      p.state.a++;
      break;
    case "stretcher":
      parts.burstHearts(p.x, gy - 14, 4);
      break;
    case "skeleton":
      p.state.until = v.t + 0.6;
      parts.sparkle(p.x, gy - 26, 5, "#ffffff");
      break;
    case "frailejon":
      p.state.b = p.state.b ? 0 : 1;
      parts.sparkle(p.x, gy - 17, 6, "#f7d870");
      break;
    case "cow":
      p.state.until = v.t + 0.4;
      parts.burstHearts(p.x + 8, gy - 14, 2);
      break;
    case "xmasTree":
      p.state.a++;
      parts.sparkle(p.x, gy - 27, 8, "#f7d870");
      for (let i = 0; i < 10; i++) {
        parts.spawn("snow", p.x + (Math.random() - 0.5) * 14, gy - 24 + Math.random() * 20, {
          vy: 10 + Math.random() * 10,
          life: 1.6,
          color: "#ffffff",
        });
      }
      break;
    case "campfire":
      p.state.until = v.t + 1.2;
      for (let i = 0; i < 12; i++) {
        parts.spawn("spark", p.x + (Math.random() - 0.5) * 6, gy - 8, {
          vx: (Math.random() - 0.5) * 20,
          vy: -20 - Math.random() * 30,
          life: 1 + Math.random(),
          color: i % 2 ? "#ffb83a" : "#ffe26a",
        });
      }
      break;
  }
}

/** Ambiente de algunos objetos (chispas de la fogata). */
export function ambientProp(p: Prop, parts: Particles, v: View, dt: number) {
  if (p.kind === "campfire" && Math.random() < dt * 3) {
    parts.spawn("spark", p.x + (Math.random() - 0.5) * 4, propBase(v) - 8, {
      vy: -14 - Math.random() * 10,
      vx: (Math.random() - 0.5) * 6,
      life: 0.9,
      color: "#ffb83a",
    });
  }
}
