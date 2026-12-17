"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ProfileId } from "@/data/profiles";
import { PROFILES } from "@/data/profiles";
import { Particles } from "@/game/particles";
import { blit, gridCanvas } from "@/game/pixel";
import { drawProp, makeProp, propHit, tapProp, type Prop } from "@/game/props";
import { SCENES, shootingStar, type View } from "@/game/scenes";
import { drawParty, makeParty, partyHit, pokeActor, updateParty } from "@/game/world";
import { useLoop, usePixelCanvas } from "@/lib/usePixelCanvas";
import { ProfileModal } from "./ProfileModal";

const WHO_TO_PROFILE = { him: "el", her: "ella", dog: "perrita" } as const;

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

    SCENES.navidad.backdrop(ctx, v);
    SCENES.navidad.ground(ctx, v, 0, v.W);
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
