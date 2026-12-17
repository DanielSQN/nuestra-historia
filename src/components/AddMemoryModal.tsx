"use client";

import { useState } from "react";
import type { Memory } from "@/data/memories";
import { SCENE_LIST, type SceneId } from "@/game/scenes";
import { EXPRESSIONS, type Expression } from "@/game/sprites/character";
import { Modal } from "./Modal";

export function AddMemoryModal({ onSave, onClose }: { onSave: (m: Memory) => void; onClose: () => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today);
  const [place, setPlace] = useState("");
  const [description, setDescription] = useState("");
  const [scene, setScene] = useState<SceneId>("parque");
  const [mood, setMood] = useState<Expression>("happy");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: `m-${Date.now().toString(36)}`,
      title: title.trim(),
      date,
      place: place.trim() || undefined,
      description: description.trim(),
      scene,
      mood,
      custom: true,
    });
  };

  return (
    <Modal title="Nuevo recuerdo" onClose={onClose} accent="pink">
      <form className="pixel-form" onSubmit={submit}>
        <label>
          Título
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nuestra primera..." required maxLength={60} />
        </label>
        <label>
          Fecha
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label>
          Lugar
          <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="¿Dónde fue?" maxLength={60} />
        </label>
        <label>
          ¿Qué pasó?
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Cuéntalo todo..." />
        </label>
        <fieldset>
          <legend>Escenario</legend>
          <div className="chips">
            {SCENE_LIST.map((s) => (
              <button type="button" key={s.id} className={`pixel-btn tiny ${scene === s.id ? "active" : ""}`} onClick={() => setScene(s.id)}>
                {s.name}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>¿Cómo nos sentimos?</legend>
          <div className="chips">
            {EXPRESSIONS.map((x) => (
              <button type="button" key={x.id} className={`pixel-btn tiny ${mood === x.id ? "active" : ""}`} onClick={() => setMood(x.id)}>
                {x.label}
              </button>
            ))}
          </div>
        </fieldset>
        <button className="pixel-btn primary" type="submit">
          Guardar recuerdo ♥
        </button>
        <p className="hint">Se guarda en este dispositivo.</p>
      </form>
    </Modal>
  );
}
