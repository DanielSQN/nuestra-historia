"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ProfileId } from "@/data/profiles";
import { PROFILES } from "@/data/profiles";
import { Particles } from "@/game/particles";
import { blit, gridCanvas, rect, seeded, skyBands } from "@/game/pixel";
import { drawProp, makeProp, propHit, tapProp, type Prop } from "@/game/props";
import { shootingStar, type View } from "@/game/scenes";
import { drawParty, makeParty, partyHit, pokeActor, updateParty } from "@/game/world";
import { useLoop, usePixelCanvas } from "@/lib/usePixelCanvas";
import { ProfileModal } from "./ProfileModal";

const WHO_TO_PROFILE = { him: "el", her: "ella", dog: "perrita" } as const;

/** Fondo del inicio, inspirado en el diseño: ciudad de noche nevando. */
function homeBackdrop(ctx: CanvasRenderingContext2D, v: View) {
  const { W, H, t } = v;
  const top = v.groundY - 6;
  skyBands(ctx, W, H, ["#161f44", "#1a264b", "#1c2852", "#1f2a59"], top);
  // estrellas
  const r = seeded(11);
  for (let i = 0; i < 40; i++) {
    const x = Math.round(r() * W);
    const y = Math.round(r() * (top * 0.6));
    const tw = Math.sin(t * (1 + r() * 2.5) + i * 1.3);
    if (tw > 0.85) {
      rect(ctx, x - 1, y, 3, 1, "#fff6c8");
      rect(ctx, x, y - 1, 1, 3, "#fff6c8");
    } else if (tw > -0.2) rect(ctx, x, y, 1, 1, "#ffffff");
  }
  // edificios con ventanas encendidas
  const layers = [
    { col: "#1f2a59", bw: 15, minH: 30, maxH: 70, seed: 2, win: "#c9a85a" },
    { col: "#263068", bw: 13, minH: 18, maxH: 54, seed: 7, win: "#f7d870" },
  ];
  for (const L of layers) {
    for (let i = 0, x = -4; x < W; i++) {
      const rr = seeded(i * 29 + L.seed);
      const w = L.bw + Math.round(rr() * 8);
      const h = L.minH + Math.round(rr() * (L.maxH - L.minH));
      rect(ctx, x, top - h, w - 2, h, L.col);
      for (let wy = top - h + 3; wy < top - 4; wy += 5) {
        for (let wx = x + 2; wx < x + w - 4; wx += 4) {
          const on = rr() > 0.45;
          const flick = Math.sin(t * 0.7 + wx * 3.1 + wy) > 0.97;
          if (on !== flick) rect(ctx, wx, wy, 1, 2, L.win);
        }
      }
      x += w;
    }
  }
  // nieve cayendo
  for (let i = 0; i < 45; i++) {
    const rr = seeded(i + 300);
    const x = Math.round((((rr() * W + Math.sin(t * 0.8 + i) * 4) % W) + W) % W);
    const y = Math.round((rr() * H + t * (8 + rr() * 10)) % top);
    rect(ctx, x, y, 1, 1, "#ffffff");
  }
  // suelo nevado
  rect(ctx, 0, top, W, H - top, "#e9eefa");
  rect(ctx, 0, top, W, 1, "#ffffff");
  for (let x = 2; x < W; x += 8) rect(ctx, x, top + 3, 4, 1, "#cfd8ea");
  for (let x = 0; x < W; x++) if ((x * 13) % 29 === 0) rect(ctx, x, v.groundY + 10 + (x % 4) * 6, 3, 1, "#d8e0f0");
}

const FLOAT_HEART = [".pp.pp.", "pwppppp", "ppppppp", ".ppppp.", "..ppp..", "...p..."];

export function HomeScreen() {
  const router = useRouter();
  const { canvasRef, size, toCanvas } = usePixelCanvas();
  const [profile, setProfile] = useState<ProfileId | null>(null);
  const [leaving, setLeaving] = useState(false);
  const state = useRef({
    parts: new Particles(),
    party: makeParty(0),
    props: [] as Prop[],
    W: 0,
    t: 0,
  });

  const view = (): View => {
    const { W, H } = size.current;
    return { W, H, groundY: Math.round(H * 0.74), camX: 0, t: state.current.t };
  };

  useEffect(() => {
    router.prefetch("/historia");
  }, [router]);

  useLoop((dt, t) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const s = state.current;
    s.t = t;
    const v = view();
    // recolocar todo si cambia el tamaño
    if (s.W !== v.W) {
      s.W = v.W;
      const cx = Math.round(v.W / 2) - 4;
      s.party = makeParty(cx);
      s.party.facing = -1;
      s.party.dogX = cx + 28;
      s.party.him.base = "happy";
      s.party.her.base = "neutral";
      s.party.dog.base = "neutral";
      s.props = [
        makeProp("xmasTree", Math.max(9, cx - 46), 3),
        makeProp("xmasTree", Math.min(v.W - 9, cx + 52), 4),
      ];
      if (v.W > 200) s.props.push(makeProp("xmasTree", 14, 5), makeProp("xmasTree", v.W - 14, 6));
    }
    updateParty(s.party, 0, dt, 0, v.W);
    if (Math.random() < dt * 0.4) {
      s.parts.spawn("heartSmall", s.party.x + (Math.random() - 0.5) * 30, v.groundY - 30, {
        vy: -8 - Math.random() * 6,
        life: 2.5,
        color: "#ff8fb0",
      });
    }
    s.parts.update(dt);

    homeBackdrop(ctx, v);
    for (const p of s.props) drawProp(ctx, p, v);
    drawParty(ctx, s.party, v);
    // corazón flotando sobre la pareja
    const hy = v.groundY - 40 + Math.round(Math.sin(t * 2) * 2);
    blit(ctx, gridCanvas("home-heart", FLOAT_HEART, { p: "#e95b8b", w: "#ffb3cb" }), s.party.x - 3, hy);
    s.parts.draw(ctx, 0, t);
  });

  const onPointerDown = (e: React.PointerEvent) => {
    const { x, y } = toCanvas(e);
    const s = state.current;
    const v = view();
    const who = partyHit(s.party, v, x, y);
    if (who) {
      pokeActor(s.party, who, s.parts, v);
      setTimeout(() => setProfile(WHO_TO_PROFILE[who]), 250);
      return;
    }
    for (let i = s.props.length - 1; i >= 0; i--) {
      if (propHit(s.props[i], v, x, y)) {
        tapProp(s.props[i], s.parts, v);
        return;
      }
    }
    if (y < v.groundY - 30) shootingStar(s.parts, x, y);
    s.parts.burstHearts(x, y, 3);
  };

  const start = () => {
    setLeaving(true);
    setTimeout(() => router.push("/historia"), 450);
  };

  return (
    <main className="screen">
      <canvas ref={canvasRef} className="pixel-canvas" onPointerDown={onPointerDown} />

      <div className="home-ui">
        <button className="title-btn" onClick={start}>
          <span className="title-small">♥ nuestra ♥</span>
          <span className="title-big">HISTORIA</span>
          <span className="title-press">toca para empezar</span>
        </button>
      </div>

      <nav className="home-people" aria-label="Conócenos">
        {(Object.keys(PROFILES) as ProfileId[]).map((id) => (
          <button key={id} className="pixel-btn small" onClick={() => setProfile(id)}>
            {PROFILES[id].name}
          </button>
        ))}
      </nav>

      {profile && <ProfileModal id={profile} onClose={() => setProfile(null)} />}
      <div className={`fade ${leaving ? "on" : ""}`} />
    </main>
  );
}
