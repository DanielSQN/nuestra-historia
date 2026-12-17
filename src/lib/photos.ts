"use client";

import { useEffect, useState } from "react";

/**
 * Fotos guardadas en este dispositivo (IndexedDB).
 * Una foto se referencia como "idb:<id>"; cualquier otra cadena es una URL
 * (por ejemplo "/fotos/neusa-1.jpg" dentro de /public).
 */

const DB = "nuestra-historia";
const STORE = "photos";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Reduce la foto (máx. 1600 px) para que no ocupe tanto. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob((b) => res(b ?? file), "image/jpeg", 0.85));
  } catch {
    return file;
  }
}

export async function savePhotos(files: FileList | File[]): Promise<string[]> {
  const refs: string[] = [];
  for (const f of Array.from(files)) {
    if (!f.type.startsWith("image/")) continue;
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const blob = await shrink(f);
    await tx("readwrite", (s) => s.put(blob, id));
    refs.push(`idb:${id}`);
  }
  return refs;
}

export async function deletePhoto(ref: string) {
  if (!ref.startsWith("idb:")) return;
  await tx("readwrite", (s) => s.delete(ref.slice(4))).catch(() => undefined);
}

const urlCache = new Map<string, string>();

export function usePhotoUrl(ref: string): string | null {
  const [url, setUrl] = useState<string | null>(() => (ref.startsWith("idb:") ? urlCache.get(ref) ?? null : ref));
  useEffect(() => {
    if (!ref.startsWith("idb:")) {
      setUrl(ref);
      return;
    }
    const hit = urlCache.get(ref);
    if (hit) {
      setUrl(hit);
      return;
    }
    let alive = true;
    tx<Blob>("readonly", (s) => s.get(ref.slice(4)))
      .then((blob) => {
        if (!blob || !alive) return;
        const u = URL.createObjectURL(blob);
        urlCache.set(ref, u);
        setUrl(u);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [ref]);
  return url;
}
