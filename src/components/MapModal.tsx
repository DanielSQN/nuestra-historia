"use client";

import { useEffect, useRef, useState } from "react";
import type { Memory } from "@/data/memories";
import { PLACES, type Place } from "@/data/places";
import { disc, rect, seeded } from "@/game/pixel";
import { formatDate } from "@/lib/storage";
import { useLoop, usePixelCanvas } from "@/lib/usePixelCanvas";
import { Lightbox, PhotoStrip } from "./Photos";
import { PIN_HOME_PALETTE, PIN_ICON, PIN_PALETTE, PixelIcon } from "./PixelIcon";

// Región que muestra el mapa (Cundinamarca, alrededor de Bogotá).
const LAT = [3.85, 5.3];
const LON = [-74.75, -73.7];
const HEADER = 22; // px internos reservados para el título
const FOOTER = 26; // y para el aviso de abajo

type LatLon = [number, number];

const RIO_BOGOTA: LatLon[] = [
  [5.3, -73.84],
  [5.12, -73.9],
  [4.95, -74.0],
  [4.8, -74.12],
  [4.68, -74.2],
  [4.57, -74.25],
  [4.48, -74.35],
  [4.4, -74.5],
  [4.3, -74.75],
];
const LAKES: { at: LatLon; rx: number; ry: number }[] = [
  { at: [5.144, -73.965], rx: 3, ry: 2 }, // Neusa
  { at: [4.53, -74.255], rx: 2, ry: 1 }, // Muña (Sibaté)
  { at: [5.0, -73.83], rx: 2, ry: 3 }, // Tominé
];

function projector(W: number, H: number) {
  const lonSpan = LON[1] - LON[0];
  const latSpan = LAT[1] - LAT[0];
  const k = Math.min((W - 10) / lonSpan, (H - HEADER - FOOTER) / latSpan);
  const ox = (W - lonSpan * k) / 2;
  const oy = HEADER + 4 + (H - HEADER - FOOTER - latSpan * k) / 2;
  return (lat: number, lon: number) => [Math.round(ox + (lon - LON[0]) * k), Math.round(oy + (LAT[1] - lat) * k)] as const;
}

/** Ruta "de carretera" con curvas, de Bogotá al lugar. */
function route(from: Place, to: Place): LatLon[] {
  const r = seeded(to.id.length * 31 + to.name.charCodeAt(0));
  const pts: LatLon[] = [[from.lat, from.lon]];
  for (let i = 1; i < 4; i++) {
    const k = i / 4;
    const j = (r() - 0.5) * 0.08;
    pts.push([from.lat + (to.lat - from.lat) * k + j, from.lon + (to.lon - from.lon) * k - j]);
  }
  pts.push([to.lat, to.lon]);
  return pts;
}

function line(ctx: CanvasRenderingContext2D, a: readonly [number, number], b: readonly [number, number], draw: (x: number, y: number, i: number) => void) {
  const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
  for (let i = 0; i <= n; i++) draw(Math.round(a[0] + ((b[0] - a[0]) * i) / n), Math.round(a[1] + ((b[1] - a[1]) * i) / n), i);
}

/** Pinta el terreno una sola vez (montañas, sabana, páramo, ríos, embalses). */
function paintTerrain(W: number, H: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const P = projector(W, H);
  const lonSpan = LON[1] - LON[0];
  const latSpan = LAT[1] - LAT[0];
  const k = Math.min((W - 10) / lonSpan, (H - HEADER - FOOTER) / latSpan);
  const ox = (W - lonSpan * k) / 2;
  const oy = HEADER + 4 + (H - HEADER - FOOTER - latSpan * k) / 2;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const lon = LON[0] + (x - ox) / k;
      const lat = LAT[1] - (y - oy) / k;
      // sabana de Bogotá (meseta plana)
      const sab = ((lat - 4.95) / 0.38) ** 2 + ((lon + 74.0) / 0.2) ** 2;
      // páramo de Sumapaz
      const par = ((lat - 4.1) / 0.28) ** 2 + ((lon + 74.2) / 0.22) ** 2;
      const n = Math.sin(lat * 47 + lon * 13) + Math.sin(lon * 61 - lat * 23) * 0.6 + Math.sin((lat + lon) * 97) * 0.3;
      let col: string;
      if (lon < -74.55) col = n > 0.6 ? "#b2bf6a" : "#c2cc78"; // bajando al valle del Magdalena
      else if (sab < 1) col = n > 1.1 ? "#9ccf7c" : "#8cc474";
      else if (par < 1) col = n > 0.7 ? "#b8bf7a" : "#a8b36c";
      else col = n > 0.9 ? "#4f8a4c" : n > -0.2 ? "#5d9a57" : "#6aa85f";
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // montañitas
  const r = seeded(7);
  for (let i = 0; i < 70; i++) {
    const lat = LAT[0] + r() * latSpan;
    const lon = LON[0] + 0.15 + r() * (lonSpan - 0.15);
    const sab = ((lat - 4.95) / 0.42) ** 2 + ((lon + 74.0) / 0.24) ** 2;
    if (sab < 1) continue;
    const [x, y] = P(lat, lon);
    rect(ctx, x, y - 2, 1, 1, "#e9eefa");
    rect(ctx, x - 1, y - 1, 3, 1, "#3f6e42");
    rect(ctx, x - 2, y, 5, 1, "#3f6e42");
    rect(ctx, x, y - 1, 1, 1, "#cfd8ea");
  }
  // frailejones en el páramo
  for (let i = 0; i < 30; i++) {
    const [x, y] = P(3.85 + r() * 0.5, -74.4 + r() * 0.4);
    rect(ctx, x, y, 1, 1, "#f7d870");
  }
  // río Bogotá
  for (let i = 0; i < RIO_BOGOTA.length - 1; i++) {
    line(ctx, P(...RIO_BOGOTA[i]), P(...RIO_BOGOTA[i + 1]), (x, y) => {
      rect(ctx, x, y, 2, 1, "#4a86c0");
    });
  }
  // embalses
  for (const l of LAKES) {
    const [x, y] = P(...l.at);
    for (let dy = -l.ry; dy <= l.ry; dy++) {
      const w = Math.round(l.rx * Math.sqrt(1 - (dy * dy) / (l.ry * l.ry + 0.01)));
      rect(ctx, x - w - 1, y + dy, w * 2 + 3, 1, "#3d77b3");
    }
    rect(ctx, x - 1, y - l.ry, 2, 1, "#8cc4ec");
  }
  // Bogotá: la ciudad
  const home = PLACES.find((p) => p.home)!;
  const [bx, by] = P(home.lat, home.lon);
  for (let i = 0; i < 26; i++) {
    const dx = Math.round((r() - 0.5) * 12);
    const dy = Math.round((r() - 0.5) * 16);
    const h = 1 + Math.round(r() * 3);
    rect(ctx, bx + dx, by + dy - h, 2, h, r() > 0.5 ? "#8a8fa6" : "#a8adc0");
    if (r() > 0.5) rect(ctx, bx + dx, by + dy - h, 1, 1, "#f7d870");
  }
  // rutas en moto
  for (const p of PLACES) {
    if (p.home) continue;
    const pts = route(home, p).map((q) => P(...q));
    for (let i = 0; i < pts.length - 1; i++) {
      line(ctx, pts[i], pts[i + 1], (x, y, j) => {
        rect(ctx, x, y, 1, 1, "#7a5a3a");
        if ((x + y + j) % 3 !== 0) rect(ctx, x, y, 1, 1, "#fff6e9");
      });
    }
  }
  // borde
  rect(ctx, 0, 0, W, HEADER - 2, "#1f2a59");
  return c;
}

function drawTinyMoto(ctx: CanvasRenderingContext2D, x: number, y: number, facing: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  if (facing < 0) ctx.scale(-1, 1);
  const b = Math.floor(t * 10) % 2;
  rect(ctx, -3, 0, 2, 2, "#1a1427");
  rect(ctx, 2, 0, 2, 2, "#1a1427");
  rect(ctx, -3, -2, 7, 2, "#c0303f");
  rect(ctx, -2, -5 - b, 2, 3, "#363041"); // ella
  rect(ctx, -2, -6 - b, 2, 1, "#241b19");
  rect(ctx, 0, -5, 2, 3, "#363041"); // él
  rect(ctx, 0, -6, 2, 1, "#241b19");
  rect(ctx, 4, -2, 1, 1, "#ffe9a0");
  ctx.restore();
}

export function MapModal({
  memories,
  onClose,
  onAddPhotos,
  onRemovePhoto,
}: {
  memories: Memory[];
  onClose: () => void;
  onAddPhotos: (memoryId: string, files: FileList) => Promise<void>;
  onRemovePhoto: (memoryId: string, ref: string) => void;
}) {
  const { canvasRef, size } = usePixelCanvas();
  const [dims, setDims] = useState({ W: 0, H: 0, scale: 1 });
  const [selected, setSelected] = useState<Place | null>(null);
  const [viewer, setViewer] = useState<{ m: Memory; i: number } | null>(null);
  const terrain = useRef<HTMLCanvasElement | null>(null);
  const ride = useRef<{ place: Place; start: number } | null>(null);
  const clock = useRef(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !viewer && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, viewer]);

  useLoop((_, t) => {
    clock.current = t;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { W, H, scale } = size.current;
    if (W !== dims.W || H !== dims.H || scale !== dims.scale) {
      setDims({ W, H, scale });
      terrain.current = paintTerrain(W, H);
    }
    if (!terrain.current) return;
    ctx.drawImage(terrain.current, 0, 0);
    const P = projector(W, H);
    // pulso en los lugares
    for (const p of PLACES) {
      const [x, y] = P(p.lat, p.lon);
      const r = 2 + Math.floor((t * 3 + p.lat * 10) % 3);
      ctx.globalAlpha = 0.35;
      disc(ctx, x, y, r, p.home ? "#7cc8ff" : "#ff8fb0");
      ctx.globalAlpha = 1;
    }
    // la moto rodando hacia el lugar elegido
    const home = PLACES.find((p) => p.home)!;
    const rd = ride.current;
    const target = rd?.place;
    const pts = target ? route(home, target).map((q) => P(...q)) : null;
    let k = rd ? Math.min(1, (t - rd.start) / 2.2) : 0;
    k = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    if (pts) {
      const seg = (pts.length - 1) * k;
      const i = Math.min(pts.length - 2, Math.floor(seg));
      const f = seg - i;
      const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f;
      const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
      drawTinyMoto(ctx, Math.round(x), Math.round(y) - 1, pts[pts.length - 1][0] - pts[0][0], t);
    } else {
      const [x, y] = P(home.lat, home.lon);
      drawTinyMoto(ctx, x + 6, y + 6, 1, 0);
    }
  });

  const P = dims.W ? projector(dims.W, dims.H) : null;
  const at = (p: Place) => memories.filter((m) => (m.placeId ?? "bogota") === p.id);

  const choose = (p: Place) => {
    setSelected(p);
    ride.current = p.home ? null : { place: p, start: clock.current };
  };

  const list = selected ? at(selected) : [];

  return (
    <div className="map-screen" role="dialog" aria-modal="true" aria-label="Nuestro mapa">
      <canvas ref={canvasRef} className="pixel-canvas" onClick={() => setSelected(null)} />
      <header className="map-header">
        <button className="pixel-btn small" onClick={onClose}>
          ◀ Volver
        </button>
        <h2>Nuestro mapa</h2>
        <span className="map-compass">N↑</span>
      </header>

      {P &&
        PLACES.map((p) => {
          const [x, y] = P(p.lat, p.lon);
          const n = at(p).length;
          return (
            <button
              key={p.id}
              className={`map-pin ${selected?.id === p.id ? "active" : ""}`}
              style={{ left: x * dims.scale, top: y * dims.scale }}
              onClick={() => choose(p)}
            >
              <PixelIcon grid={PIN_ICON} palette={p.home ? PIN_HOME_PALETTE : PIN_PALETTE} scale={3} />
              <span className="map-label">
                {p.name}
                {n > 0 && <b>{n}</b>}
              </span>
            </button>
          );
        })}

      {!selected && <p className="map-hint pixel-box">Toca un lugar para ver lo que vivimos ahí 🏍️</p>}

      {selected && (
        <section className="map-sheet pixel-box">
          <header>
            <div>
              <h3>{selected.name}</h3>
              <small>{selected.note}</small>
            </div>
            <button className="pixel-btn small" onClick={() => setSelected(null)} aria-label="Cerrar">
              ✕
            </button>
          </header>
          {list.length === 0 && <p className="hint">Aún no hay recuerdos aquí.</p>}
          {list.map((m) => (
            <article key={m.id} className="map-memory">
              <h4>
                {m.title}
                <small>
                  {formatDate(m.date)}
                  {m.transport === "moto" && " · 🏍️"}
                </small>
              </h4>
              <PhotoStrip photos={m.photos ?? []} onOpen={(i) => setViewer({ m, i })} onAdd={(f) => onAddPhotos(m.id, f)} />
            </article>
          ))}
        </section>
      )}

      {viewer && (
        <Lightbox
          photos={viewer.m.photos ?? []}
          index={viewer.i}
          caption={viewer.m.title}
          onClose={() => setViewer(null)}
          onDelete={(ref) => onRemovePhoto(viewer.m.id, ref)}
        />
      )}
    </div>
  );
}
