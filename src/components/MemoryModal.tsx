"use client";

import type { Memory } from "@/data/memories";
import { SCENE_LIST } from "@/game/scenes";
import { formatDate } from "@/lib/storage";
import { Modal } from "./Modal";
import { PixelPortrait } from "./PixelPortrait";

export function MemoryModal({
  memory,
  index,
  total,
  onClose,
  onDelete,
}: {
  memory: Memory;
  index: number;
  total: number;
  onClose: () => void;
  onDelete?: () => void;
}) {
  const scene = SCENE_LIST.find((s) => s.id === memory.scene)?.name;
  return (
    <Modal title={`Recuerdo ${index + 1}/${total}`} onClose={onClose} accent="gold">
      <div className="memory">
        <div className="memory-portraits">
          <PixelPortrait who="him" expression={memory.mood} scale={4} />
          <PixelPortrait who="her" expression={memory.mood} scale={4} />
          <PixelPortrait who="dog" expression={memory.mood === "sad" ? "neutral" : "happy"} scale={4} />
        </div>
        <h3 className="memory-title">{memory.title}</h3>
        <p className="memory-meta">
          <span>📅 {formatDate(memory.date)}</span>
          {memory.place && <span>📍 {memory.place}</span>}
          {scene && <span className="tag">{scene}</span>}
        </p>
        <p className="memory-desc">{memory.description}</p>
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
    </Modal>
  );
}
