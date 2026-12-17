import { disc, rect } from "./pixel";

/** Muletas a los lados de un sprite de 14 px de ancho (x = borde izquierdo). */
export function drawCrutches(ctx: CanvasRenderingContext2D, x: number, feetY: number, swing = 0) {
  const ix = Math.round(x);
  for (const [cx, dir] of [
    [ix - 1, -1],
    [ix + 14, 1],
  ] as const) {
    const tip = cx + dir * swing;
    rect(ctx, cx - 1, feetY - 11, 3, 1, "#5a5e78"); // almohadilla de la axila
    rect(ctx, cx, feetY - 10, 1, 5, "#b8bdd0");
    rect(ctx, cx - dir, feetY - 6, 1, 1, "#5a5e78"); // agarradera
    rect(ctx, tip, feetY - 5, 1, 5, "#b8bdd0");
    rect(ctx, tip, feetY, 1, 1, "#2b1d2e");
  }
}

/**
 * Moto (vista lateral) mirando a la derecha; cx = centro, groundY = piso.
 * `t` anima las ruedas cuando está andando.
 */
export function drawMoto(
  ctx: CanvasRenderingContext2D,
  cx: number,
  groundY: number,
  t: number,
  moving: boolean,
  facing: 1 | -1,
) {
  ctx.save();
  const x0 = Math.round(cx);
  if (facing === -1) {
    ctx.translate(x0 * 2 + 1, 0);
    ctx.scale(-1, 1);
  }
  const g = groundY;
  const body = "#c0303f";
  const bodyHi = "#e0545f";
  const dark = "#1a1427";
  const chrome = "#c9ced9";
  // sombra
  ctx.globalAlpha = 0.25;
  rect(ctx, x0 - 14, g, 29, 1, "#000000");
  ctx.globalAlpha = 1;
  // ruedas
  for (const wx of [x0 - 10, x0 + 10]) {
    disc(ctx, wx, g - 4, 4, dark);
    disc(ctx, wx, g - 4, 2, "#6a6f85");
    const a = moving ? t * 18 : 0;
    rect(ctx, wx + Math.round(Math.cos(a) * 2), g - 4 + Math.round(Math.sin(a) * 2), 1, 1, chrome);
    rect(ctx, wx, g - 4, 1, 1, dark);
  }
  // escape y motor
  rect(ctx, x0 - 14, g - 5, 10, 2, chrome);
  rect(ctx, x0 - 14, g - 5, 10, 1, "#eef1f6");
  rect(ctx, x0 - 4, g - 7, 7, 4, "#4a4d66");
  rect(ctx, x0 - 3, g - 6, 5, 1, "#6a6f85");
  // chasis y tanque
  rect(ctx, x0 - 11, g - 10, 18, 3, body);
  rect(ctx, x0 - 11, g - 10, 18, 1, bodyHi);
  rect(ctx, x0 - 1, g - 12, 8, 3, body);
  rect(ctx, x0, g - 12, 6, 1, bodyHi);
  // guardabarros
  rect(ctx, x0 - 14, g - 9, 6, 1, body);
  rect(ctx, x0 + 7, g - 9, 6, 1, body);
  // tijera delantera, manubrio y farola
  for (let i = 0; i < 6; i++) rect(ctx, x0 + 7 + Math.floor(i / 2), g - 14 + i * 2, 1, 2, chrome);
  rect(ctx, x0 + 5, g - 15, 4, 1, dark);
  rect(ctx, x0 + 10, g - 12, 2, 2, "#ffe9a0");
  rect(ctx, x0 + 12, g - 12, 1, 2, "#fff6c8");
  // sillín
  rect(ctx, x0 - 12, g - 12, 12, 2, dark);
  ctx.restore();
}
