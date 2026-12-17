"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Memory } from "@/data/memories";
import { TOGETHER_SINCE, type ProfileId } from "@/data/profiles";
import { Particles } from "@/game/particles";
import type { View } from "@/game/scenes";
import { setExpression } from "@/game/world";
import {
  ambientWorld,
  createWorld,
  drawParty,
  drawWorld,
  makeParty,
  partyModeAt,
  pokeActor,
  SPACING,
  START_X,
  tapWorld,
  updateParty,
  type Marker,
} from "@/game/world";
import { daysSince, formatDate } from "@/lib/storage";
import { useMemories } from "@/lib/useMemories";
import { useLoop, usePixelCanvas } from "@/lib/usePixelCanvas";
import { AddMemoryModal } from "./AddMemoryModal";
import { MemoryModal } from "./MemoryModal";
import { ProfileModal } from "./ProfileModal";

const WHO_TO_PROFILE = { him: "el", her: "ella", dog: "perrita" } as const;
const TIP_KEY = "nuestra-historia:tip-seen";

export function HistoryGame() {
  const { canvasRef, size, toCanvas } = usePixelCanvas();
  const { memories, addMemory, deleteMemory: removeMemory, addPhotos, removePhoto } = useMemories();
  // el mundo solo se reconstruye si cambian los recuerdos (no al agregar fotos)
  const worldKey = memories.map((m) => `${m.id}:${m.date}:${m.scene}:${m.transport ?? ""}`).join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const world = useMemo(() => createWorld(memories), [worldKey]);

  const [near, setNear] = useState<Marker | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const openMemory = memories.find((m) => m.id === openId) ?? null;
  const [adding, setAdding] = useState(false);
  const [profile, setProfile] = useState<ProfileId | null>(null);
  const [days, setDays] = useState<number | null>(null);
  const [tip, setTip] = useState(false);

  const s = useRef({
    parts: new Particles(),
    party: makeParty(START_X - 60),
    dir: 0 as -1 | 0 | 1,
    keys: new Set<string>(),
    hold: 0 as -1 | 0 | 1,
    camX: 0,
    t: 0,
    near: null as Marker | null,
  });

  useEffect(() => {
    setDays(daysSince(TOGETHER_SINCE));
    setTip(!localStorage.getItem(TIP_KEY));
  }, []);

  const view = useCallback((): View => {
    const { W, H, scale } = size.current;
    // deja espacio abajo para la tarjeta del recuerdo y los controles
    const groundY = Math.min(Math.round(H * 0.8), H - Math.max(30, Math.ceil(200 / scale)));
    return { W, H, groundY, camX: s.current.camX, t: s.current.t };
  }, [size]);

  const paused = !!(openMemory || adding || profile);

  const open = useCallback(
    (m: Memory) => {
      const g = s.current;
      setExpression(g.party.him, m.mood, g.t, 9999);
      setExpression(g.party.her, m.mood, g.t, 9999);
      setExpression(g.party.dog, m.mood === "sad" ? "neutral" : "happy", g.t, 9999);
      g.parts.burstHearts(g.party.x, view().groundY - 28, 6);
      setOpenId(m.id);
    },
    [view],
  );

  const closeMemory = () => {
    const g = s.current;
    g.party.him.until = g.party.her.until = g.party.dog.until = 0;
    setOpenId(null);
  };

  useLoop((dt, t) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const g = s.current;
    g.t = t;
    const k = g.keys;
    const keyDir = (k.has("ArrowRight") || k.has("d") ? 1 : 0) - (k.has("ArrowLeft") || k.has("a") ? 1 : 0);
    const dir = paused ? 0 : ((g.hold || keyDir) as -1 | 0 | 1);
    g.party.mode = partyModeAt(world, g.party.x);
    updateParty(g.party, dir, dt, 16, world.endX - 24);

    const v0 = view();
    const target = g.party.x - v0.W / 2;
    g.camX = world.width < v0.W ? (world.width - v0.W) / 2 : Math.max(0, Math.min(world.width - v0.W, target));
    const v = { ...v0, camX: Math.round(g.camX) };

    // ¿estamos cerca de un recuerdo?
    let found: Marker | null = null;
    for (const m of world.markers) if (Math.abs(m.x - g.party.x) < 24) found = m;
    if (found !== g.near) {
      g.near = found;
      setNear(found);
      if (found) {
        setExpression(g.party.her, "happy", t, 1.2);
        setExpression(g.party.him, "happy", t, 1.2);
      }
    }

    // humito del escape de la moto
    if (g.party.mode.moto && g.party.moving && Math.random() < dt * 14) {
      g.parts.spawn("spark", g.party.x - g.party.facing * 14, v.groundY - 4, {
        vx: -g.party.facing * (10 + Math.random() * 10),
        vy: -4 - Math.random() * 6,
        life: 0.6,
        color: "#c9ced9",
      });
    }
    ambientWorld(world, g.parts, v, dt);
    g.parts.update(dt);
    drawWorld(ctx, world, v, found);
    drawParty(ctx, g.party, v);
    g.parts.draw(ctx, v.camX, t);
  });

  // teclado (escritorio)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      s.current.keys.add(e.key);
      if ((e.key === "Enter" || e.key === " ") && s.current.near && !paused) {
        e.preventDefault();
        open(s.current.near.memory);
      }
    };
    const up = (e: KeyboardEvent) => s.current.keys.delete(e.key);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [open, paused]);

  // un toque = reacción; doble toque sobre un personaje = ver su perfil
  const lastTap = useRef({ who: "", at: 0 });
  const onPointerDown = (e: React.PointerEvent) => {
    const { x, y } = toCanvas(e);
    const g = s.current;
    const v = { ...view(), camX: Math.round(g.camX) };
    const res = tapWorld(world, g.party, g.parts, v, x + v.camX, y);
    if (res.type === "marker") open(res.marker.memory);
    if (res.type === "actor") {
      const now = performance.now();
      if (lastTap.current.who === res.who && now - lastTap.current.at < 400) {
        setProfile(WHO_TO_PROFILE[res.who]);
        lastTap.current.who = "";
        return;
      }
      lastTap.current = { who: res.who, at: now };
      pokeActor(g.party, res.who, g.parts, v);
    }
  };

  const holdProps = (d: -1 | 1) => ({
    onPointerDown: (e: React.PointerEvent) => {
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      s.current.hold = d;
    },
    onPointerUp: () => (s.current.hold = 0),
    onPointerCancel: () => (s.current.hold = 0),
    onLostPointerCapture: () => (s.current.hold = 0),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  const saveMemory = async (m: Memory, files: FileList | null) => {
    await addMemory(m, files);
    setAdding(false);
    // ir hasta el nuevo recuerdo
    const idx = [...memories, m].sort((a, b) => a.date.localeCompare(b.date)).findIndex((x) => x.id === m.id);
    s.current.party.x = START_X + idx * SPACING - 8;
    s.current.party.dogX = s.current.party.x - 28;
  };

  const deleteMemory = async (m: Memory) => {
    await removeMemory(m);
    closeMemory();
  };

  const nearIndex = near ? memories.indexOf(near.memory) : -1;

  return (
    <main className="screen">
      <canvas ref={canvasRef} className="pixel-canvas" onPointerDown={onPointerDown} />

      <header className="hud-top">
        <Link href="/" className="pixel-btn small" aria-label="Volver al inicio">
          ◀ Inicio
        </Link>
        <div className="hud-days pixel-box">{days !== null ? <>♥ {days} días juntos</> : "♥"}</div>
        <button className="pixel-btn small primary" onClick={() => setAdding(true)} aria-label="Agregar recuerdo">
          + Nuevo
        </button>
      </header>

      {tip && (
        <div className="tip pixel-box" onClick={() => (setTip(false), localStorage.setItem(TIP_KEY, "1"))}>
          <p>
            Camina con <b>◀ ▶</b>. Al llegar a un letrero ♥ pulsa <b>VER</b>.
          </p>
          <p>¡Toca todo! Árboles, flores, el cielo, el mar… y a nosotros (doble toque = perfil).</p>
          <span className="hint">toca para cerrar</span>
        </div>
      )}

      <footer className="hud-bottom">
        {near && (
          <div className="near-card pixel-box" onClick={() => open(near.memory)}>
            <span className="near-date">{formatDate(near.memory.date)}</span>
            <span className="near-title">{near.memory.title}</span>
          </div>
        )}
        <div className="controls">
          <button className="pad-btn" {...holdProps(-1)} aria-label="Caminar a la izquierda">
            ◀
          </button>
          <button
            className={`pad-btn action ${near ? "ready" : ""}`}
            disabled={!near}
            onClick={() => near && open(near.memory)}
            aria-label="Ver recuerdo"
          >
            VER
          </button>
          <button className="pad-btn" {...holdProps(1)} aria-label="Caminar a la derecha">
            ▶
          </button>
        </div>
      </footer>

      {openMemory && (
        <MemoryModal
          memory={openMemory}
          index={memories.indexOf(openMemory)}
          total={memories.length}
          onClose={closeMemory}
          onDelete={openMemory.custom ? () => deleteMemory(openMemory) : undefined}
          onAddPhotos={(files) => addPhotos(openMemory.id, files)}
          onRemovePhoto={(ref) => removePhoto(openMemory.id, ref)}
        />
      )}
      {adding && <AddMemoryModal onSave={saveMemory} onClose={() => setAdding(false)} />}
      {profile && <ProfileModal id={profile} onClose={() => setProfile(null)} />}
      <span className="sr-only" aria-live="polite">
        {near ? `Cerca de: ${near.memory.title} (${nearIndex + 1} de ${memories.length})` : ""}
      </span>
    </main>
  );
}
