import { HEART, HEART_SMALL, gridCanvas, blit, rect } from "./pixel";

export type ParticleKind =
  | "heart"
  | "heartSmall"
  | "leaf"
  | "petal"
  | "snow"
  | "spark"
  | "drop"
  | "bird"
  | "shootingStar"
  | "coconut"
  | "butterfly"
  | "bubble";

export interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  gravity: number;
  floor?: number; // rebota en el piso (y)
  seed: number;
}

export class Particles {
  list: Particle[] = [];

  spawn(kind: ParticleKind, x: number, y: number, o: Partial<Particle> = {}) {
    const life = o.life ?? 1.5;
    this.list.push({
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      color: "#ffffff",
      gravity: 0,
      seed: Math.random() * 1000,
      ...o,
      life,
      max: life,
    });
  }

  burstHearts(x: number, y: number, n = 5) {
    for (let i = 0; i < n; i++) {
      this.spawn(i % 2 ? "heart" : "heartSmall", x + (Math.random() - 0.5) * 10, y, {
        vx: (Math.random() - 0.5) * 20,
        vy: -18 - Math.random() * 18,
        life: 1.2 + Math.random() * 0.6,
        color: ["#ff5d7a", "#ff8fa8", "#e0435a"][i % 3],
      });
    }
  }

  sparkle(x: number, y: number, n = 6, color = "#fff6b0") {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.spawn("spark", x, y, {
        vx: Math.cos(a) * 26,
        vy: Math.sin(a) * 26,
        life: 0.5 + Math.random() * 0.3,
        color,
      });
    }
  }

  update(dt: number) {
    for (const p of this.list) {
      p.life -= dt;
      p.vy += p.gravity * dt;
      if (p.kind === "leaf" || p.kind === "petal" || p.kind === "snow") {
        p.x += Math.sin((p.max - p.life) * 4 + p.seed) * 12 * dt;
      }
      if (p.kind === "butterfly") {
        p.vx = Math.sin((p.max - p.life) * 2 + p.seed) * 14;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.floor !== undefined && p.y > p.floor) {
        p.y = p.floor;
        p.vy *= -0.45;
        p.vx *= 0.7;
        if (Math.abs(p.vy) < 6) p.vy = 0;
      }
    }
    this.list = this.list.filter((p) => p.life > 0);
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, t: number) {
    for (const p of this.list) {
      const x = Math.round(p.x - camX);
      const y = Math.round(p.y);
      const fade = Math.min(1, p.life / Math.min(0.5, p.max));
      ctx.globalAlpha = p.kind === "coconut" || p.kind === "bird" ? 1 : fade;
      switch (p.kind) {
        case "heart":
          blit(ctx, gridCanvas("p-heart" + p.color, HEART, { x: p.color }), x - 2, y - 2);
          break;
        case "heartSmall":
          blit(ctx, gridCanvas("p-hearts" + p.color, HEART_SMALL, { x: p.color }), x - 1, y - 1);
          break;
        case "leaf":
        case "petal":
          rect(ctx, x, y, 2, 1, p.color);
          rect(ctx, x + (Math.sin(t * 6 + p.seed) > 0 ? 1 : 0), y + 1, 1, 1, p.color);
          break;
        case "snow":
        case "drop":
        case "spark":
          rect(ctx, x, y, 1, 1, p.color);
          break;
        case "bird": {
          const up = Math.sin(t * 14 + p.seed) > 0;
          const c = p.color;
          rect(ctx, x, y, 1, 1, c);
          if (up) {
            rect(ctx, x - 2, y - 1, 2, 1, c);
            rect(ctx, x + 1, y - 1, 2, 1, c);
          } else {
            rect(ctx, x - 2, y + 1, 2, 1, c);
            rect(ctx, x + 1, y + 1, 2, 1, c);
          }
          break;
        }
        case "shootingStar": {
          for (let i = 0; i < 10; i++) {
            ctx.globalAlpha = fade * (1 - i / 10);
            rect(ctx, x - i * Math.sign(p.vx || 1), y - Math.round(i * (p.vy / Math.abs(p.vx || 1))), 1, 1, i < 2 ? "#ffffff" : p.color);
          }
          break;
        }
        case "coconut":
          rect(ctx, x - 1, y - 3, 3, 3, "#6b4226");
          rect(ctx, x - 1, y - 3, 1, 1, "#8a5a36");
          break;
        case "butterfly": {
          const open = Math.sin(t * 18 + p.seed) > 0;
          rect(ctx, x, y, 1, 2, "#2b1d2e");
          if (open) {
            rect(ctx, x - 2, y - 1, 2, 2, p.color);
            rect(ctx, x + 1, y - 1, 2, 2, p.color);
          } else {
            rect(ctx, x - 1, y, 1, 2, p.color);
            rect(ctx, x + 1, y, 1, 2, p.color);
          }
          break;
        }
        case "bubble": {
          // globito con corazón (para el perrito)
          rect(ctx, x - 4, y - 4, 9, 7, "#ffffff");
          rect(ctx, x - 3, y - 5, 7, 1, "#ffffff");
          rect(ctx, x - 3, y + 3, 7, 1, "#ffffff");
          rect(ctx, x - 2, y + 4, 2, 1, "#ffffff");
          blit(ctx, gridCanvas("p-bubble-heart", HEART, { x: "#e0435a" }), x - 2, y - 2);
          break;
        }
      }
    }
    ctx.globalAlpha = 1;
  }
}
