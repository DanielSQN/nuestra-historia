import { disc, ellipse, rect, seeded, skyBands } from "../pixel";
import type { Particles } from "../particles";

export type SceneId = "fisio" | "parque" | "ciudad" | "campo" | "playa" | "montana" | "navidad";

export interface View {
  W: number;
  H: number;
  /** línea de los pies de los personajes */
  groundY: number;
  camX: number;
  t: number;
}

export interface SceneDef {
  id: SceneId;
  name: string;
  /** cielo + capas lejanas (parallax) — ocupa toda la pantalla */
  backdrop(ctx: CanvasRenderingContext2D, v: View): void;
  /** suelo entre x0 y x1 (coordenadas de pantalla) */
  ground(ctx: CanvasRenderingContext2D, v: View, x0: number, x1: number): void;
  /** qué pasa al tocar el cielo */
  skyTap(p: Particles, wx: number, y: number, v: View): void;
  /** efectos ambientales que se generan solos */
  ambient?(p: Particles, v: View, dt: number): void;
  /** tipos de objetos interactivos de este escenario */
  props: string[];
}

export const SCENE_LIST: { id: SceneId; name: string }[] = [
  { id: "fisio", name: "Consultorio" },
  { id: "campo", name: "Campo / embalse" },
  { id: "parque", name: "Parque" },
  { id: "playa", name: "Playa" },
  { id: "ciudad", name: "Ciudad" },
  { id: "montana", name: "Montaña" },
  { id: "navidad", name: "Navidad" },
];

const wrap = (v: number, m: number) => ((v % m) + m) % m;

function cloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, c = "#ffffff", sh = "#dbe9f7") {
  ellipse(ctx, x, y + 1, 8 * s, 3 * s, sh);
  ellipse(ctx, x, y, 8 * s, 3 * s, c);
  disc(ctx, x - 3 * s, y - 2 * s, Math.round(3 * s), c);
  disc(ctx, x + 2 * s, y - 3 * s, Math.round(4 * s), c);
}

/** Cresta de colinas/montañas con parallax. */
function ridge(
  ctx: CanvasRenderingContext2D,
  v: View,
  base: number,
  amp: number,
  freq: number,
  parallax: number,
  color: string,
  seed = 0,
) {
  ctx.fillStyle = color;
  const off = v.camX * parallax;
  for (let x = 0; x < v.W; x++) {
    const wx = x + off;
    const h = Math.sin(wx * freq + seed) * amp + Math.sin(wx * freq * 2.3 + seed * 2) * amp * 0.4;
    const top = Math.round(base - amp - h);
    ctx.fillRect(x, top, 1, v.H - top);
  }
}

function stars(ctx: CanvasRenderingContext2D, v: View, count: number, maxY: number, parallax = 0.05) {
  const r = seeded(42);
  for (let i = 0; i < count; i++) {
    const x = Math.round(wrap(r() * 600 - v.camX * parallax, v.W));
    const y = Math.round(r() * maxY);
    const tw = Math.sin(v.t * (1 + r() * 3) + i);
    if (tw > 0.85) {
      rect(ctx, x - 1, y, 3, 1, "#fff6c8");
      rect(ctx, x, y - 1, 1, 3, "#fff6c8");
    } else if (tw > -0.3) {
      rect(ctx, x, y, 1, 1, i % 5 === 0 ? "#ffd6f0" : "#ffffff");
    }
  }
}

export function shootingStar(p: Particles, wx: number, y: number) {
  p.spawn("shootingStar", wx, y, { vx: 90, vy: 35, life: 0.9, color: "#ffe9a8" });
}

// ---------------------------------------------------------------- PARQUE
const parque: SceneDef = {
  id: "parque",
  name: "Parque",
  props: ["tree", "flower", "bench", "flower"],
  backdrop(ctx, v) {
    const horizon = v.groundY - 8;
    skyBands(ctx, v.W, v.H, ["#5bb8f5", "#6ec6ff", "#86d1ff", "#9edbff", "#b8e6ff", "#d2f0ff"], horizon);
    // sol
    const sx = v.W - 28;
    disc(ctx, sx, 26, 12, "#fff2b0");
    disc(ctx, sx, 26, 9, "#ffd84a");
    // nubes
    for (let i = 0; i < 4; i++) {
      const x = wrap(i * 97 + v.t * (3 + i) - v.camX * 0.1, v.W + 60) - 30;
      cloud(ctx, x, 20 + i * 14 + Math.sin(i) * 6, i % 2 ? 1 : 1.4);
    }
    ridge(ctx, v, horizon - 4, 10, 0.02, 0.15, "#a6dba0", 1);
    ridge(ctx, v, horizon + 2, 6, 0.035, 0.35, "#7cc477", 3);
  },
  ground(ctx, v, x0, x1) {
    const top = v.groundY - 8;
    rect(ctx, x0, top, x1 - x0, v.H - top, "#58a852");
    rect(ctx, x0, top, x1 - x0, 2, "#7fd174");
    // camino de tierra
    rect(ctx, x0, v.groundY - 3, x1 - x0, 7, "#d9b27a");
    rect(ctx, x0, v.groundY - 3, x1 - x0, 1, "#e9c995");
    rect(ctx, x0, v.groundY + 4, x1 - x0, 1, "#b88f5a");
    for (let x = Math.floor(x0); x < x1; x++) {
      const wx = Math.round(x + v.camX);
      if (wrap(wx * 7, 23) === 0) rect(ctx, x, top - 1, 1, 2, "#7fd174");
      if (wrap(wx * 13, 31) === 0) rect(ctx, x, v.groundY + 9 + (wx % 3) * 4, 2, 1, "#4a9445");
      if (wrap(wx * 5, 19) === 0) rect(ctx, x, v.groundY, 1, 1, "#c49a62");
    }
  },
  skyTap(p, wx, y) {
    for (let i = 0; i < 3; i++) {
      p.spawn("bird", wx - i * 6, y + i * 3, { vx: 30 + i * 4, vy: -8, life: 4, color: "#2b1d2e" });
    }
  },
  ambient(p, v, dt) {
    if (Math.random() < dt * 0.25) {
      p.spawn("butterfly", v.camX + Math.random() * v.W, v.groundY - 6, {
        vy: -6,
        life: 6,
        color: ["#ff8fc8", "#ffd84a", "#a8f0ff"][Math.floor(Math.random() * 3)],
      });
    }
  },
};

// ---------------------------------------------------------------- PLAYA
const playa: SceneDef = {
  id: "playa",
  name: "Playa",
  props: ["palm", "umbrella", "shell", "shell"],
  backdrop(ctx, v) {
    const horizon = v.groundY - 30;
    skyBands(ctx, v.W, v.H, ["#3b2b6b", "#5a3480", "#8c428e", "#c25590", "#ee7a7a", "#ffa36b", "#ffcf7d"], horizon);
    // sol poniéndose
    const sx = Math.round(v.W / 2 - v.camX * 0.05 + 40);
    disc(ctx, wrap(sx, v.W + 40) - 20, horizon, 16, "#ffe28a");
    disc(ctx, wrap(sx, v.W + 40) - 20, horizon, 12, "#fff1b8");
    // nubes rosadas
    for (let i = 0; i < 3; i++) {
      const x = wrap(i * 120 + v.t * 2 - v.camX * 0.08, v.W + 60) - 30;
      cloud(ctx, x, 18 + i * 16, 1.2, "#ffb3c7", "#d98aa8");
    }
    // mar
    const sea = v.groundY - 10;
    rect(ctx, 0, horizon, v.W, sea - horizon, "#3d5fa8");
    rect(ctx, 0, horizon, v.W, 2, "#ffb07a");
    rect(ctx, 0, horizon + 4, v.W, 5, "#4a70bd");
    rect(ctx, 0, horizon + 12, v.W, sea - horizon - 12, "#2f4f93");
    // brillos del sol sobre el agua
    for (let i = 0; i < 26; i++) {
      const r = seeded(i + 7);
      const x = Math.round(wrap(r() * v.W + Math.sin(v.t + i) * 3 - v.camX * 0.2, v.W));
      const y = horizon + 2 + Math.round(r() * (sea - horizon - 4));
      if (Math.sin(v.t * 3 + i) > 0) rect(ctx, x, y, 3, 1, "#ffd9a0");
    }
    // olas que llegan a la orilla
    const wave = Math.round(Math.sin(v.t * 1.6) * 2);
    for (let x = 0; x < v.W; x++) {
      const wx = x + v.camX;
      const y = sea + wave + Math.round(Math.sin(wx * 0.15 + v.t * 2));
      rect(ctx, x, y, 1, 2, "#e8f6ff");
    }
  },
  ground(ctx, v, x0, x1) {
    const top = v.groundY - 7;
    rect(ctx, x0, top, x1 - x0, v.H - top, "#f3d9a4");
    rect(ctx, x0, top, x1 - x0, 2, "#d9bb82");
    for (let x = Math.floor(x0); x < x1; x++) {
      const wx = Math.round(x + v.camX);
      if (wrap(wx * 11, 17) === 0) rect(ctx, x, v.groundY + 4 + (wx % 4) * 5, 1, 1, "#dcbc84");
      if (wrap(wx * 3, 29) === 0) rect(ctx, x, v.groundY + 10 + (wx % 5) * 3, 2, 1, "#e6c993");
    }
  },
  skyTap(p, wx, y, v) {
    if (y > v.groundY - 30) {
      // splash en el mar
      for (let i = 0; i < 8; i++) {
        p.spawn("drop", wx, y, {
          vx: (Math.random() - 0.5) * 40,
          vy: -30 - Math.random() * 30,
          gravity: 120,
          life: 0.8,
          color: i % 2 ? "#e8f6ff" : "#9fd4ff",
        });
      }
      return;
    }
    p.spawn("bird", wx, y, { vx: -26, vy: -4, life: 5, color: "#ffffff" });
    p.spawn("bird", wx + 8, y + 4, { vx: -24, vy: -5, life: 5, color: "#ffffff" });
  },
};

// ---------------------------------------------------------------- CIUDAD
const ciudad: SceneDef = {
  id: "ciudad",
  name: "Ciudad",
  props: ["building", "lamp", "building", "lamp"],
  backdrop(ctx, v) {
    const horizon = v.groundY - 8;
    skyBands(ctx, v.W, v.H, ["#0b0d2a", "#11143a", "#181c4a", "#21255a", "#2c2e6a", "#3b3a7a"], horizon);
    stars(ctx, v, 50, horizon - 40);
    // luna
    disc(ctx, 30, 26, 10, "#fff3c4");
    disc(ctx, 34, 23, 9, "#11143a");
    // skyline lejano
    const layers = [
      { par: 0.15, base: horizon - 6, col: "#1c1f4a", win: "#5d5a9a", seed: 3, maxH: 60 },
      { par: 0.35, base: horizon, col: "#262a5e", win: "#ffd46b", seed: 9, maxH: 44 },
    ];
    for (const L of layers) {
      const off = v.camX * L.par;
      const bw = 18;
      const first = Math.floor(off / bw) - 1;
      for (let i = first; i < first + Math.ceil(v.W / bw) + 3; i++) {
        const r = seeded(i * 31 + L.seed);
        const h = 16 + Math.round(r() * L.maxH);
        const w = bw - 2 - Math.round(r() * 4);
        const x = Math.round(i * bw - off);
        rect(ctx, x, L.base - h, w, h + 20, L.col);
        for (let wy = L.base - h + 4; wy < L.base - 4; wy += 5) {
          for (let wx = x + 2; wx < x + w - 2; wx += 4) {
            if (r() > 0.55) rect(ctx, wx, wy, 2, 2, L.win);
          }
        }
      }
    }
  },
  ground(ctx, v, x0, x1) {
    const top = v.groundY - 6;
    rect(ctx, x0, top, x1 - x0, 12, "#6b6f8a");
    rect(ctx, x0, top, x1 - x0, 1, "#8a8eab");
    rect(ctx, x0, top + 12, x1 - x0, 2, "#4a4d66");
    rect(ctx, x0, top + 14, x1 - x0, v.H, "#2f3147");
    for (let x = Math.floor(x0); x < x1; x++) {
      const wx = Math.round(x + v.camX);
      if (wrap(wx, 12) === 0) rect(ctx, x, top + 1, 1, 11, "#5a5e78");
      if (wrap(wx, 24) < 10) rect(ctx, x, top + 24, 1, 2, "#ffd46b");
    }
  },
  skyTap(p, wx, y) {
    shootingStar(p, wx, y);
  },
};

// ---------------------------------------------------------------- MONTAÑA
const montana: SceneDef = {
  id: "montana",
  name: "Montaña",
  props: ["pine", "campfire", "pine", "pine"],
  backdrop(ctx, v) {
    const horizon = v.groundY - 8;
    skyBands(ctx, v.W, v.H, ["#1e2a55", "#2a3a6b", "#40598f", "#6a82b5", "#a2b6d8", "#d6e2f2"], horizon);
    stars(ctx, v, 25, horizon / 3);
    // montañas con nieve
    const off = v.camX * 0.15;
    const mw = 70;
    const first = Math.floor(off / mw) - 1;
    for (let i = first; i < first + Math.ceil(v.W / mw) + 3; i++) {
      const r = seeded(i * 17 + 5);
      const peak = horizon - 30 - Math.round(r() * 40);
      const cx = Math.round(i * mw - off + r() * 20);
      const half = 40 + Math.round(r() * 15);
      for (let y = peak; y < horizon; y++) {
        const k = (y - peak) / (horizon - peak);
        const w = Math.round(half * k);
        const snow = y < peak + (horizon - peak) * 0.3;
        rect(ctx, cx - w, y, w, 1, snow ? "#f4f8ff" : "#5b6fa0");
        rect(ctx, cx, y, w, 1, snow ? "#cfdcf2" : "#4a5c8c");
      }
    }
    // pinos lejanos
    const off2 = v.camX * 0.35;
    for (let i = Math.floor(off2 / 9) - 1; i < Math.floor(off2 / 9) + v.W / 9 + 2; i++) {
      const x = Math.round(i * 9 - off2);
      const h = 10 + (wrap(i * 7, 5) * 2);
      for (let y = 0; y < h; y++) {
        const w = Math.round((y / h) * 4);
        rect(ctx, x - w, horizon - h + y, w * 2 + 1, 1, "#2c4a5e");
      }
    }
    // nieve cayendo
    for (let i = 0; i < 40; i++) {
      const r = seeded(i + 100);
      const x = Math.round(wrap(r() * v.W + Math.sin(v.t + i) * 6 - v.camX * 0.5, v.W));
      const y = Math.round(wrap(r() * v.H + v.t * (10 + r() * 12), v.groundY));
      rect(ctx, x, y, 1, 1, "#ffffff");
    }
  },
  ground(ctx, v, x0, x1) {
    const top = v.groundY - 8;
    rect(ctx, x0, top, x1 - x0, v.H - top, "#eef4ff");
    rect(ctx, x0, top, x1 - x0, 2, "#ffffff");
    rect(ctx, x0, v.groundY + 3, x1 - x0, 1, "#cfdcf2");
    for (let x = Math.floor(x0); x < x1; x++) {
      const wx = Math.round(x + v.camX);
      if (wrap(wx * 7, 19) === 0) rect(ctx, x, v.groundY + 8 + (wx % 4) * 4, 3, 1, "#cfdcf2");
    }
  },
  skyTap(p, wx, y) {
    for (let i = 0; i < 14; i++) {
      p.spawn("snow", wx + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 8, {
        vy: 8 + Math.random() * 10,
        vx: (Math.random() - 0.5) * 10,
        life: 2.5,
        color: "#ffffff",
      });
    }
  },
};

// ---------------------------------------------------------------- NAVIDAD
// Ciudad de noche nevando, como el diseño del inicio.
const navidad: SceneDef = {
  id: "navidad",
  name: "Navidad",
  props: ["xmasTree", "gifts", "snowman", "xmasTree"],
  backdrop(ctx, v) {
    const { W, H, t } = v;
    const top = v.groundY - 6;
    skyBands(ctx, W, H, ["#161f44", "#1a264b", "#1c2852", "#1f2a59"], top);
    stars(ctx, v, 35, top * 0.45);
    // edificios con ventanas encendidas (parallax)
    const layers = [
      { col: "#1f2a59", bw: 20, minH: 34, maxH: 74, seed: 2, win: "#c9a85a", par: 0.15 },
      { col: "#263068", bw: 17, minH: 20, maxH: 56, seed: 7, win: "#f7d870", par: 0.3 },
    ];
    for (const L of layers) {
      const off = v.camX * L.par;
      const first = Math.floor(off / L.bw) - 1;
      for (let i = first; i < first + Math.ceil(W / L.bw) + 3; i++) {
        const r = seeded(i * 29 + L.seed);
        const w = L.bw - 1 - Math.round(r() * 4);
        const h = L.minH + Math.round(r() * (L.maxH - L.minH));
        const x = Math.round(i * L.bw - off);
        rect(ctx, x, top - h, w, h, L.col);
        for (let wy = top - h + 3; wy < top - 4; wy += 5) {
          for (let wx = x + 2; wx < x + w - 2; wx += 4) {
            const on = r() > 0.45;
            const flick = Math.sin(t * 0.7 + wx * 3.1 + wy) > 0.97;
            if (on !== flick) rect(ctx, wx, wy, 1, 2, L.win);
          }
        }
      }
    }
    // guirnalda de luces colgando sobre el camino
    const gOff = v.camX * 0.6;
    const span = 48;
    const gy0 = Math.round(top - 46);
    const bulbs = ["#e0435a", "#7cc8ff", "#f7d870", "#7fd174", "#ff8fb0"];
    for (let x = 0; x < W; x++) {
      const wx = x + gOff;
      const k = wrap(wx, span) / span;
      const y = gy0 + Math.round(Math.sin(k * Math.PI) * 8);
      rect(ctx, x, y, 1, 1, "#141a38");
      const bi = Math.floor(wx);
      if (wrap(bi, 6) === 0) {
        const n = Math.floor(bi / 6);
        const on = Math.sin(t * 3 + n * 1.7) > -0.3;
        rect(ctx, x, y + 1, 1, 2, on ? bulbs[wrap(n, bulbs.length)] : "#2a2f55");
      }
    }
    // nieve cayendo
    for (let i = 0; i < 45; i++) {
      const r = seeded(i + 300);
      const x = Math.round(wrap(r() * W + Math.sin(t * 0.8 + i) * 4 - v.camX * 0.4, W));
      const y = Math.round(wrap(r() * H + t * (8 + r() * 10), top));
      rect(ctx, x, y, 1, 1, "#ffffff");
    }
  },
  ground(ctx, v, x0, x1) {
    const top = v.groundY - 6;
    rect(ctx, x0, top, x1 - x0, v.H - top, "#e9eefa");
    rect(ctx, x0, top, x1 - x0, 1, "#ffffff");
    for (let x = Math.floor(x0); x < x1; x++) {
      const wx = Math.round(x + v.camX);
      if (wrap(wx, 8) < 4) rect(ctx, x, top + 3, 1, 1, "#cfd8ea");
      if (wrap(wx * 13, 29) === 0) rect(ctx, x, v.groundY + 10 + wrap(wx, 4) * 6, 3, 1, "#d8e0f0");
    }
  },
  skyTap(p, wx, y) {
    shootingStar(p, wx, y);
    for (let i = 0; i < 10; i++) {
      p.spawn("snow", wx + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 8, {
        vy: 8 + Math.random() * 10,
        vx: (Math.random() - 0.5) * 10,
        life: 2.5,
        color: "#ffffff",
      });
    }
  },
};

// ---------------------------------------------------------------- CONSULTORIO
// El consultorio de fisioterapia donde nos reencontramos.
const fisio: SceneDef = {
  id: "fisio",
  name: "Consultorio",
  props: ["bars", "ball", "stretcher", "skeleton"],
  backdrop(ctx, v) {
    const { W, H, t, camX } = v;
    const floor = v.groundY - 6;
    // pared
    rect(ctx, 0, 0, W, floor, "#dff1ec");
    for (let x = 0; x < W; x++) if (wrap(x + camX, 6) === 0) rect(ctx, x, 0, 1, floor - 22, "#d3e9e3");
    // zócalo
    rect(ctx, 0, floor - 22, W, 22, "#b9ddd4");
    rect(ctx, 0, floor - 22, W, 2, "#ffffff");
    rect(ctx, 0, floor - 1, W, 1, "#8fc4b8");
    // ventanas, cuadros y reloj (se mueven con el mundo)
    const slot = 120;
    const first = Math.floor(camX / slot) - 1;
    for (let i = first; i < first + Math.ceil(W / slot) + 2; i++) {
      const x = Math.round(i * slot - camX);
      // ventana con cielo
      const wy = floor - 78;
      rect(ctx, x + 10, wy, 40, 32, "#ffffff");
      rect(ctx, x + 12, wy + 2, 36, 28, "#9edbff");
      rect(ctx, x + 12, wy + 20, 36, 10, "#b8e6ff");
      const cx = x + 14 + Math.round(wrap(t * 3 + i * 13, 40));
      if (cx < x + 44) {
        rect(ctx, cx, wy + 8, 6, 2, "#ffffff");
        rect(ctx, cx + 1, wy + 7, 3, 1, "#ffffff");
      }
      rect(ctx, x + 29, wy + 2, 2, 28, "#ffffff");
      rect(ctx, x + 12, wy + 15, 36, 2, "#ffffff");
      rect(ctx, x + 8, wy + 32, 44, 2, "#c9e3dc");
      // cartel con cruz
      rect(ctx, x + 64, floor - 70, 14, 14, "#ffffff");
      rect(ctx, x + 69, floor - 67, 4, 8, "#ff5d7a");
      rect(ctx, x + 67, floor - 65, 8, 4, "#ff5d7a");
      // póster de anatomía: un pie (¡el tobillo!)
      rect(ctx, x + 86, floor - 74, 18, 24, "#2b1d2e");
      rect(ctx, x + 87, floor - 73, 16, 22, "#fff6e9");
      rect(ctx, x + 92, floor - 70, 3, 10, "#f2c29b");
      rect(ctx, x + 92, floor - 61, 8, 3, "#f2c29b");
      rect(ctx, x + 93, floor - 62, 2, 2, "#e0435a");
      rect(ctx, x + 89, floor - 55, 12, 1, "#7cc8ff");
      // reloj
      const rx = x + 110;
      disc(ctx, rx, floor - 80, 6, "#2b1d2e");
      disc(ctx, rx, floor - 80, 5, "#ffffff");
      const a = t * 0.5 + i;
      rect(ctx, rx + Math.round(Math.cos(a) * 3), floor - 80 + Math.round(Math.sin(a) * 3), 1, 1, "#2b1d2e");
      rect(ctx, rx, floor - 80, 1, 1, "#e0435a");
    }
  },
  ground(ctx, v, x0, x1) {
    const top = v.groundY - 6;
    rect(ctx, x0, top, x1 - x0, v.H - top, "#e8c9a0");
    for (let x = Math.floor(x0); x < x1; x++) {
      const wx = Math.round(x + v.camX);
      if (wrap(wx, 16) === 0) rect(ctx, x, top, 1, v.H - top, "#d6b48a");
    }
    for (let y = top + 6; y < v.H; y += 7) rect(ctx, x0, y, x1 - x0, 1, "#d6b48a");
  },
  skyTap(p, wx, y) {
    p.burstHearts(wx, y, 3);
  },
};

// ---------------------------------------------------------------- CAMPO / EMBALSE
// Montañas verdes de Cundinamarca, embalse y frailejones (Neusa, Sibaté, Cabrera).
const campo: SceneDef = {
  id: "campo",
  name: "Campo / embalse",
  props: ["frailejon", "pine", "frailejon", "cow"],
  backdrop(ctx, v) {
    const horizon = v.groundY - 8;
    skyBands(ctx, v.W, v.H, ["#5aa7e0", "#6fb7ea", "#86c6f0", "#a3d5f5", "#c5e6f8"], horizon);
    for (let i = 0; i < 4; i++) {
      const x = wrap(i * 90 + v.t * (2 + i) - v.camX * 0.1, v.W + 60) - 30;
      cloud(ctx, x, 16 + i * 13, i % 2 ? 1 : 1.3);
    }
    ridge(ctx, v, horizon - 34, 14, 0.018, 0.1, "#7d9fbf", 2);
    ridge(ctx, v, horizon - 22, 12, 0.026, 0.2, "#5f8f6f", 5);
    ridge(ctx, v, horizon - 12, 8, 0.04, 0.3, "#4f8a55", 8);
    // embalse
    const lake = horizon - 14;
    rect(ctx, 0, lake, v.W, 8, "#4a86c0");
    rect(ctx, 0, lake, v.W, 1, "#8cc4ec");
    for (let i = 0; i < 14; i++) {
      const r = seeded(i + 50);
      const x = Math.round(wrap(r() * v.W - v.camX * 0.35 + Math.sin(v.t + i) * 2, v.W));
      if (Math.sin(v.t * 2 + i) > 0) rect(ctx, x, lake + 2 + Math.round(r() * 5), 3, 1, "#cfe8fb");
    }
    // pinos al borde del embalse
    const off = v.camX * 0.4;
    for (let i = Math.floor(off / 11) - 1; i < Math.floor(off / 11) + v.W / 11 + 2; i++) {
      if (wrap(i * 7, 3) === 0) continue;
      const x = Math.round(i * 11 - off);
      const h = 8 + wrap(i * 5, 4) * 2;
      for (let y = 0; y < h; y++) rect(ctx, x - Math.round(y / 3), lake - h + y + 4, Math.round(y / 3) * 2 + 1, 1, "#2f5e45");
    }
    ridge(ctx, v, horizon + 2, 3, 0.06, 0.5, "#6fb35f", 1);
  },
  ground(ctx, v, x0, x1) {
    const top = v.groundY - 8;
    rect(ctx, x0, top, x1 - x0, v.H - top, "#5ea852");
    rect(ctx, x0, top, x1 - x0, 2, "#86cc74");
    // carretera para la moto
    rect(ctx, x0, v.groundY - 3, x1 - x0, 8, "#5a5a66");
    rect(ctx, x0, v.groundY - 3, x1 - x0, 1, "#787887");
    rect(ctx, x0, v.groundY + 5, x1 - x0, 1, "#3e3e48");
    for (let x = Math.floor(x0); x < x1; x++) {
      const wx = Math.round(x + v.camX);
      if (wrap(wx, 14) < 6) rect(ctx, x, v.groundY + 1, 1, 1, "#f7d870");
      if (wrap(wx * 7, 23) === 0) rect(ctx, x, top - 1, 1, 2, "#86cc74");
      if (wrap(wx * 13, 31) === 0) rect(ctx, x, v.groundY + 10 + wrap(wx, 3) * 4, 2, 1, "#4a9445");
    }
  },
  skyTap(p, wx, y, v) {
    if (y > v.groundY - 24) {
      for (let i = 0; i < 6; i++)
        p.spawn("drop", wx, y, { vx: (Math.random() - 0.5) * 30, vy: -25 - Math.random() * 20, gravity: 120, life: 0.7, color: "#cfe8fb" });
      return;
    }
    for (let i = 0; i < 3; i++) p.spawn("bird", wx - i * 6, y + i * 3, { vx: 28 + i * 4, vy: -6, life: 4, color: "#2b1d2e" });
  },
};

export const SCENES: Record<SceneId, SceneDef> = { fisio, parque, ciudad, campo, playa, montana, navidad };
