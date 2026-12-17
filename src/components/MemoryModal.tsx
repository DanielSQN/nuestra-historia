"use client";

import { useState } from "react";
import type { Memory } from "@/data/memories";
import { placeById } from "@/data/places";
import { SCENE_LIST } from "@/game/scenes";
import { formatDate } from "@/lib/storage";
import { Modal } from "./Modal";
import { Lightbox, PhotoStrip } from "./Photos";
import { PixelPortrait } from "./PixelPortrait";

export function MemoryModal({
  memory,
  index,
  total,
  onClose,
  onDelete,
  onAddPhotos,
  onRemovePhoto,
}: {
  memory: Memory;
  index: number;
  total: number;
  onClose: () => void;
  onDelete?: () => void;
  onAddPhotos?: (files: FileList) => Promise<void>;
  onRemovePhoto?: (ref: string) => void;
}) {
  const [viewer, setViewer] = useState<number | null>(null);
  const scene = SCENE_LIST.find((s) => s.id === memory.scene)?.name;
  const outfit = memory.scene === "fisio" ? "fisio" : "normal";
  const photos = memory.photos ?? [];
  const place = memory.place ?? placeById(memory.placeId)?.name;

  return (
    <Modal title={`Recuerdo ${index + 1}/${total}`} onClose={onClose} accent="gold">
      <div className="memory">
        <div className={`memory-portraits scene-${memory.scene}`}>
          <PixelPortrait who="him" outfit={outfit} expression={memory.mood} scale={5} />
          <PixelPortrait who="her" outfit={outfit} expression={memory.mood} scale={5} />
        </div>
        <h3 className="memory-title">{memory.title}</h3>
        <p className="memory-meta">
          <span>📅 {formatDate(memory.date)}</span>
          {place && <span>📍 {place}</span>}
          {memory.transport === "moto" && <span>🏍️ En moto</span>}
          {scene && <span className="tag">{scene}</span>}
        </p>
        <p className="memory-desc">{memory.description}</p>

        <h4 className="section-title">Fotos de ese día</h4>
        <PhotoStrip photos={photos} onOpen={setViewer} onAdd={onAddPhotos} />

        {onDelete && (
          <button
            className="pixel-btn small danger"
            onClick={() => {
              if (confirm("¿Borrar este recuerdo de este dispositivo?")) onDelete();
            }}
          >
            Borrar recuerdo
          </button>
        )}
      </div>
      {viewer !== null && (
        <Lightbox
          photos={photos}
          index={viewer}
          caption={memory.title}
          onClose={() => setViewer(null)}
          onDelete={onRemovePhoto}
        />
      )}
    </Modal>
  );
}
