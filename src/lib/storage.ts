import { SEED_MEMORIES, type Memory } from "@/data/memories";

const KEY = "nuestra-historia:memories:v1";

export function loadCustomMemories(): Memory[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Memory[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomMemories(list: Memory[]) {
  window.localStorage.setItem(KEY, JSON.stringify(list));
}

export function sortMemories(list: Memory[]): Memory[] {
  return [...list].sort((a, b) => a.date.localeCompare(b.date));
}

export function allMemories(custom: Memory[]): Memory[] {
  return sortMemories([...SEED_MEMORIES, ...custom]);
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  return `${d} ${months[m - 1]} ${y}`;
}

export function daysSince(iso: string): number {
  const start = new Date(iso + "T00:00:00");
  return Math.max(0, Math.floor((Date.now() - start.getTime()) / 86400000));
}
