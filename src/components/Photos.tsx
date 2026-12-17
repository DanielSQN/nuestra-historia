"use client";

import { useEffect, useRef, useState } from "react";
import { usePhotoUrl } from "@/lib/photos";

export function PhotoThumb({ src, onClick, label }: { src: string; onClick?: () => void; label?: string }) {
  const url = usePhotoUrl(src);
  return (
    <button className="photo-thumb" onClick={onClick} aria-label={label ?? "Ver foto"}>
      {url ? <img src={url} alt="" loading="lazy" /> : <span className="photo-loading">♥</span>}
    </button>
  );
}

/** Polaroid vacía para cuando todavía no hay fotos. */
export function EmptyPolaroid({ text = "Aquí va una foto" }: { text?: string }) {
  return (
    <div className="polaroid-empty">
      <span>📷</span>
      <small>{text}</small>
    </div>
  );
}

/** Fila de fotos de un recuerdo con botón para agregar más. */
export function PhotoStrip({
  photos,
  onOpen,
  onAdd,
}: {
  photos: string[];
  onOpen: (index: number) => void;
  onAdd?: (files: FileList) => Promise<void>;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="photo-grid">
      {photos.map((p, i) => (
        <PhotoThumb key={p} src={p} onClick={() => onOpen(i)} />
      ))}
      {photos.length === 0 && !onAdd && <EmptyPolaroid />}
      {onAdd && (
        <>
          <button className="photo-add" onClick={() => input.current?.click()} disabled={busy}>
            {busy ? "Guardando…" : "+ Fotos"}
          </button>
          <input
            ref={input}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={async (e) => {
              if (!e.target.files?.length) return;
              setBusy(true);
              await onAdd(e.target.files);
              setBusy(false);
              e.target.value = "";
            }}
          />
        </>
      )}
    </div>
  );
}

/** Visor de fotos a pantalla completa. */
export function Lightbox({
  photos,
  index,
  caption,
  onClose,
  onDelete,
}: {
  photos: string[];
  index: number;
  caption?: string;
  onClose: () => void;
  onDelete?: (ref: string) => void;
}) {
  const [i, setI] = useState(index);
  const ref = photos[Math.min(i, photos.length - 1)];
  const url = usePhotoUrl(ref ?? "");
  const go = (d: number) => setI((x) => (x + d + photos.length) % photos.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!ref) return null;
  return (
    <div className="lightbox" onClick={onClose}>
      <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
        {url && <img src={url} alt={caption ?? ""} />}
        <div className="lightbox-bar">
          <button className="pixel-btn small" onClick={() => go(-1)} disabled={photos.length < 2} aria-label="Anterior">
            ◀
          </button>
          <span>
            {caption && <b>{caption} · </b>}
            {i + 1}/{photos.length}
          </span>
          <button className="pixel-btn small" onClick={() => go(1)} disabled={photos.length < 2} aria-label="Siguiente">
            ▶
          </button>
        </div>
        <div className="lightbox-actions">
          {onDelete && ref.startsWith("idb:") && (
            <button
              className="pixel-btn tiny danger"
              onClick={() => {
                if (confirm("¿Quitar esta foto?")) {
                  onDelete(ref);
                  onClose();
                }
              }}
            >
              Quitar foto
            </button>
          )}
          <button className="pixel-btn small" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
