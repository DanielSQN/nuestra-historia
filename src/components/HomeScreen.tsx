"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ProfileId } from "@/data/profiles";
import { PROFILES } from "@/data/profiles";
import { Particles } from "@/game/particles";
import { disc, ellipse, rect, seeded, skyBands } from "@/game/pixel";
import { drawProp, makeProp, propHit, tapProp, type Prop } from "@/game/props";
import { shootingStar, type View } from "@/game/scenes";
import { drawParty, makeParty, partyHit, pokeActor, updateParty } from "@/game/world";
import { useLoop, usePixelCanvas } from "@/lib/usePixelCanvas";
import { ProfileModal } from "./ProfileModal";

const WHO_TO_PROFILE = { him: "el", her: "ella", dog: "perrito" } as const;

function homeBackdrop(ctx: CanvasRenderingContext2D, v: View) {
  const { W, H, t } = v;
  skyBands(ctx, W, H, ["#1a1240", "#2a1a5a", "#45207a", "#6b2a8a", "#9a3a8f", "#cc5a8a", "#f08a8a", "#ffb48a"], v.groundY - 6);
  // estrellas
  const r = seeded(11);
  for (let i = 0; i < 60; i++) {
    const x = Math.round(r() * W);
    const y = Math.round(r() * (v.groundY * 0.55));
    const tw = Math.sin(t * (1 + r() * 2.5) + i * 1.3);
    if (tw > 0.8) {
      rect(ctx, x - 1, y, 3, 1, "#fff6c8");
      rect(ctx, x, y - 1, 1, 3, "#fff6c8");
    } else if (tw > -0.4) rect(ctx, x, y, 1, 1, "#ffffff");
  }
  // luna
  disc(ctx, W - 26, 30, 11, "#fff3c4");
  disc(ctx, W - 30, 27, 3, "#efe0a8");
  disc(ctx, W - 22, 35, 2, "#efe0a8");
  // nubes rosadas
  for (let i = 0; i < 3; i++) {
    const x = (((i * 110 + t * (2 + i)) % (W + 60)) + W + 60) % (W + 60) - 30;
    const y = v.groundY * 0.45 + i * 12;
    ellipse(ctx, x, y + 1, 12, 3, "#c86a9a");
    ellipse(ctx, x, y, 12, 3, "#f5a3c4");
    disc(ctx, x - 4, y - 2, 4, "#f5a3c4");
    disc(ctx, x + 4, y - 3, 5, "#f5a3c4");
  }
  // colinas
  const hill = (base: number, amp: number, f: number, c: string, s: number) => {
    ctx.fillStyle = c;
    for (let x = 0; x < W; x++) {
      const top = Math.round(base - Math.sin(x * f + s) * amp - amp);
      ctx.fillRect(x, top, 1, H - top);
    }
  };
  hill(v.groundY - 14, 8, 0.03, "#5a2f7a", 1);
  hill(v.groundY - 6, 5, 0.05, "#3f6a5a", 4);
  // suelo
  const top = v.groundY - 8;
  rect(ctx, 0, top, W, H - top, "#3f8a4a");
  rect(ctx, 0, top, W, 2, "#5fb35a");
  for (let x = 0; x < W; x++) {
    if ((x * 7) % 23 === 0) rect(ctx, x, top - 1, 1, 2, "#5fb35a");
    if ((x * 13) % 29 === 0) rect(ctx, x, v.groundY + 6 + (x % 4) * 5, 2, 1, "#347a40");
  }
}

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
      s.party.dogX = cx + 26;
      s.party.him.base = "happy";
      s.party.her.base = "love";
      s.props = [
        makeProp("tree", Math.max(18, cx - 52), 3),
        makeProp("flower", cx - 30, 7),
        makeProp("flower", cx + 42, 8),
        makeProp("flower", cx + 48, 9),
        makeProp("lamp", Math.min(v.W - 10, cx + 60), 4),
      ];
      s.props[4].state.b = 1;
    }
    updateParty(s.party, 0, dt, 0, v.W);
    if (Math.random() < dt * 0.6) {
      s.parts.spawn("heartSmall", Math.random() * v.W, v.groundY - 4, {
        vy: -10 - Math.random() * 8,
        life: 3,
        color: "#ff8fa8",
      });
    }
    s.parts.update(dt);

    homeBackdrop(ctx, v);
    for (const p of s.props) drawProp(ctx, p, v);
    drawParty(ctx, s.party, v);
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
