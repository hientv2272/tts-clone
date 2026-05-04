"use client";

import type { Voice } from "./providers/types";

export function isWebSpeechAvailable(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined"
  );
}

export function loadWebSpeechVoices(): Promise<Voice[]> {
  if (!isWebSpeechAvailable()) return Promise.resolve([]);
  return new Promise((resolve) => {
    const tryLoad = () => {
      const native = window.speechSynthesis.getVoices();
      if (native.length === 0) return false;
      const langLabel = (lang: string) => {
        try {
          return (
            new Intl.DisplayNames(["vi"], { type: "language" }).of(
              lang.split("-")[0]
            ) || lang
          );
        } catch {
          return lang;
        }
      };
      const voices: Voice[] = native.map((v, i) => ({
        id: `web-speech:${v.voiceURI || v.name}-${i}`,
        provider: "web-speech",
        nativeId: v.voiceURI || v.name,
        name: `${v.name} ${v.localService ? "" : "☁"}`.trim(),
        language: v.lang,
        languageLabel: langLabel(v.lang),
        gender:
          /female|woman|nữ|aria|jenny|sara/i.test(v.name)
            ? "female"
            : /male|man|nam|davis|guy|john/i.test(v.name)
              ? "male"
              : "neutral",
      }));
      resolve(voices);
      return true;
    };
    if (tryLoad()) return;
    // Voices may load async — wait for the event
    const handler = () => {
      if (tryLoad()) {
        window.speechSynthesis.removeEventListener("voiceschanged", handler);
      }
    };
    window.speechSynthesis.addEventListener("voiceschanged", handler);
    // Fallback: resolve empty after 1.5s
    setTimeout(() => {
      window.speechSynthesis.removeEventListener("voiceschanged", handler);
      resolve([]);
    }, 1500);
  });
}

export interface WebSpeechPlayOptions {
  text: string;
  voice: Voice;
  speed?: number;
  pitch?: number;
  volume?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (e: Error) => void;
}

export function playWebSpeech({
  text,
  voice,
  speed = 1,
  pitch = 0,
  volume = 1,
  onStart,
  onEnd,
  onError,
}: WebSpeechPlayOptions): void {
  if (!isWebSpeechAvailable()) {
    onError?.(new Error("Trình duyệt không hỗ trợ Web Speech API."));
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  const native = synth
    .getVoices()
    .find((v) => (v.voiceURI || v.name) === voice.nativeId);
  if (native) utter.voice = native;
  utter.lang = voice.language;
  utter.rate = Math.max(0.1, Math.min(10, speed));
  // Map pitch from -10..10 → 0..2
  utter.pitch = Math.max(0, Math.min(2, 1 + pitch / 10));
  utter.volume = Math.max(0, Math.min(1, volume));
  utter.onstart = () => onStart?.();
  utter.onend = () => onEnd?.();
  utter.onerror = (e: SpeechSynthesisErrorEvent) =>
    onError?.(new Error(`Web Speech error: ${e.error}`));
  synth.speak(utter);
}

export function stopWebSpeech(): void {
  if (!isWebSpeechAvailable()) return;
  window.speechSynthesis.cancel();
}

export function pauseWebSpeech(): void {
  if (!isWebSpeechAvailable()) return;
  window.speechSynthesis.pause();
}

export function resumeWebSpeech(): void {
  if (!isWebSpeechAvailable()) return;
  window.speechSynthesis.resume();
}
