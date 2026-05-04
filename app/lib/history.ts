"use client";

export interface HistoryEntry {
  id: string;
  createdAt: number;
  voiceId: string;
  voiceName: string;
  provider: string;
  text: string;
  pitch: number;
  speed: number;
  /** Object URL while session is alive (revoke on unmount) */
  audioUrl?: string;
  /** Persisted as base64 in localStorage; expires after 7 days */
  audioBase64?: string;
  contentType: string;
  status: "ready" | "error";
  error?: string;
  durationMs?: number;
  sizeBytes?: number;
}

const KEY = "tts-clone:history:v1";
const MAX_ITEMS = 100;
const EXPIRES_DAYS = 7;
const MAX_BYTES_PER_ITEM = 1.5 * 1024 * 1024; // ~1.5 MB

function safeParse(raw: string | null): HistoryEntry[] {
  if (!raw) return [];
  try {
    const out = JSON.parse(raw) as HistoryEntry[];
    if (!Array.isArray(out)) return [];
    return out;
  } catch {
    return [];
  }
}

function pruneExpired(items: HistoryEntry[]): HistoryEntry[] {
  const cutoff = Date.now() - EXPIRES_DAYS * 24 * 60 * 60 * 1000;
  return items.filter((e) => e.createdAt > cutoff);
}

export function getHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  return pruneExpired(safeParse(window.localStorage.getItem(KEY)));
}

export function saveHistory(items: HistoryEntry[]): void {
  if (typeof window === "undefined") return;
  // Strip blob URLs (not serializable across reloads) but keep base64 if small
  const serializable = items.slice(0, MAX_ITEMS).map((e) => ({
    ...e,
    audioUrl: undefined,
    audioBase64:
      e.audioBase64 && e.audioBase64.length < MAX_BYTES_PER_ITEM * 1.4
        ? e.audioBase64
        : undefined,
  }));
  try {
    window.localStorage.setItem(KEY, JSON.stringify(serializable));
  } catch (err) {
    // Quota exceeded — drop the audio data and try again
    try {
      window.localStorage.setItem(
        KEY,
        JSON.stringify(
          serializable.map((e) => ({ ...e, audioBase64: undefined }))
        )
      );
    } catch {
      console.warn("History storage quota exceeded:", err);
    }
  }
}

export function pushHistory(entry: HistoryEntry): HistoryEntry[] {
  const list = [entry, ...getHistory()].slice(0, MAX_ITEMS);
  saveHistory(list);
  return list;
}

export function deleteHistory(id: string): HistoryEntry[] {
  const list = getHistory().filter((e) => e.id !== id);
  saveHistory(list);
  return list;
}

export function clearHistory(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}

export async function blobToBase64(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export function base64ToBlob(b64: string, contentType: string): Blob {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: contentType });
}
