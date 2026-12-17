"use client";

import { useState } from "react";
import type { Memory } from "@/data/memories";
import { formatDate } from "@/lib/storage";
import { Modal } from "./Modal";
import { EmptyPolaroid, Lightbox, PhotoStrip } from "./Photos";

/** "Nuestras fotos": todas las fotos juntos, agrupadas por recuerdo. */
export function GalleryModal({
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
  const [viewer, setViewer] = useState<{ m: Memory; i: number } | null>(null);
  const total = memories.reduce((n, m) => n + (m.photos?.length ?? 0), 0);

  return (
    <Modal title="Nuestras fotos" onClose={onClose} accent="pink">
      {total === 0 && (
        <div className="gallery-empty">
          <div className="polaroids">
            <EmptyPolaroid />
            <EmptyPolaroid text="Santiago y Majito" />
            <EmptyPolaroid text="♥" />
          </div>
          <p>Todavía no hay fotos. Agrégalas a cada recuerdo con “+ Fotos”.</p>
        </div>
      )}
      <div className="gallery">
        {memories.map((m) => (
          <section key={m.id} className="gallery-section">
            <h3>
              {m.title} <small>{formatDate(m.date)}</small>
            </h3>
            <PhotoStrip photos={m.photos ?? []} onOpen={(i) => setViewer({ m, i })} onAdd={(f) => onAddPhotos(m.id, f)} />
          </section>
        ))}
      </div>
      {viewer && (
        <Lightbox
          photos={viewer.m.photos ?? []}
          index={viewer.i}
          caption={viewer.m.title}
          onClose={() => setViewer(null)}
          onDelete={(ref) => onRemovePhoto(viewer.m.id, ref)}
        />
      )}
    </Modal>
  );
}
