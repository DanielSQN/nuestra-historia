"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Memory } from "@/data/memories";
import { allMemories, loadCustomMemories, saveCustomMemories } from "./storage";
import { deletePhoto, savePhotos } from "./photos";

const EXTRA_KEY = "nuestra-historia:extra-photos:v1";

function loadExtra(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(EXTRA_KEY) || "{}");
  } catch {
    return {};
  }
}

/**
 * Recuerdos (los iniciales + los creados en la app) con sus fotos
 * (las del código + las agregadas desde este dispositivo).
 */
export function useMemories() {
  const [custom, setCustom] = useState<Memory[]>([]);
  const [extra, setExtra] = useState<Record<string, string[]>>({});

  useEffect(() => {
    setCustom(loadCustomMemories());
    setExtra(loadExtra());
  }, []);

  const memories = useMemo(
    (): Memory[] => allMemories(custom).map((m) => ({ ...m, photos: [...(m.photos ?? []), ...(extra[m.id] ?? [])] })),
    [custom, extra],
  );

  const persistExtra = (next: Record<string, string[]>) => {
    setExtra(next);
    localStorage.setItem(EXTRA_KEY, JSON.stringify(next));
  };

  const addMemory = useCallback(
    async (m: Memory, files?: FileList | File[] | null) => {
      const refs = files && files.length ? await savePhotos(files) : [];
      const next = [...loadCustomMemories(), { ...m, photos: [...(m.photos ?? []), ...refs] }];
      saveCustomMemories(next);
      setCustom(next);
    },
    [],
  );

  const deleteMemory = useCallback(async (m: Memory) => {
    const next = loadCustomMemories().filter((x) => x.id !== m.id);
    saveCustomMemories(next);
    setCustom(next);
    for (const r of m.photos ?? []) await deletePhoto(r);
  }, []);

  const addPhotos = useCallback(async (memoryId: string, files: FileList | File[]) => {
    const refs = await savePhotos(files);
    const cur = loadExtra();
    persistExtra({ ...cur, [memoryId]: [...(cur[memoryId] ?? []), ...refs] });
  }, []);

  const removePhoto = useCallback(async (memoryId: string, ref: string) => {
    const cur = loadExtra();
    if (cur[memoryId]?.includes(ref)) {
      persistExtra({ ...cur, [memoryId]: cur[memoryId].filter((r) => r !== ref) });
    } else {
      // foto de un recuerdo creado en la app
      const list = loadCustomMemories().map((m) =>
        m.id === memoryId ? { ...m, photos: (m.photos ?? []).filter((r) => r !== ref) } : m,
      );
      saveCustomMemories(list);
      setCustom(list);
    }
    await deletePhoto(ref);
  }, []);

  return { memories, addMemory, deleteMemory, addPhotos, removePhoto };
}
