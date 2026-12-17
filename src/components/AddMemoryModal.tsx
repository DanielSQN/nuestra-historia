"use client";

import { useState } from "react";
import { PLACES } from "@/data/places";
import type { Memory } from "@/data/memories";
import { SCENE_LIST, type SceneId } from "@/game/scenes";
import { EXPRESSIONS, type Expression } from "@/game/sprites/character";
import { Modal } from "./Modal";

export function AddMemoryModal({
  onSave,
  onClose,
}: {
  onSave: (m: Memory, files: FileList | null) => Promise<void>;
  onClose: () => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today);
  const [place, setPlace] = useState("");
  const [description, setDescription] = useState("");
  const [scene, setScene] = useState<SceneId>("ciudad");
  const [mood, setMood] = useState<Expression>("happy");
  const [placeId, setPlaceId] = useState("bogota");
  const [moto, setMoto] = useState(false);
  const [files, setFiles] = useState<FileList | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    await onSave({
      id: `m-${Date.now().toString(36)}`,
      title: title.trim(),
      date,
      place: place.trim() || undefined,
      description: description.trim(),
      placeId,
      transport: moto ? "moto" : undefined,
      scene,
      mood,
      custom: true,
    }, files);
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
          Lugar en el mapa
          <select value={placeId} onChange={(e) => setPlaceId(e.target.value)}>
            {PLACES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={moto} onChange={(e) => setMoto(e.target.checked)} /> Fuimos en moto 🏍️
        </label>
        <label>
          Fotos
          <input type="file" accept="image/*" multiple onChange={(e) => setFiles(e.target.files)} />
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
        <button className="pixel-btn primary" type="submit" disabled={saving}>
          {saving ? "Guardando…" : "Guardar recuerdo ♥"}
        </button>
        <p className="hint">Se guarda (con sus fotos) en este dispositivo.</p>
      </form>
    </Modal>
  );
}
