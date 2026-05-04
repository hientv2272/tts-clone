"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ProviderInfo, Voice } from "@/app/lib/providers/types";
import { LanguageSelect } from "./LanguageSelect";
import { VoicePicker } from "./VoicePicker";
import { Slider } from "./Slider";
import { AudioPlayer } from "./AudioPlayer";
import {
  CopyIcon,
  DownloadIcon,
  PlayIcon,
  SparklesIcon,
  StopIcon,
  TrashIcon,
  ZapIcon,
} from "./Icons";
import {
  isWebSpeechAvailable,
  loadWebSpeechVoices,
  playWebSpeech,
  stopWebSpeech,
} from "@/app/lib/web-speech";
import {
  blobToBase64,
  getHistory,
  pushHistory,
  type HistoryEntry,
} from "@/app/lib/history";
import { cn } from "@/app/lib/cn";
import { HistoryPanel } from "./HistoryPanel";

const MAX_CHARS = 5000;

type Status = "idle" | "loading" | "speaking" | "ready" | "error";

interface StudioInitialData {
  serverVoices: Voice[];
  providers: ProviderInfo[];
}

export function TTSStudio({
  serverVoices: initialServerVoices,
  providers,
}: StudioInitialData) {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState<string>("all");
  const [voices, setVoices] = useState<Voice[]>(initialServerVoices);
  const [voice, setVoice] = useState<Voice | null>(null);
  const [speed, setSpeed] = useState(1);
  const [pitch, setPitch] = useState(0);
  const [volume, setVolume] = useState(1);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [detecting, setDetecting] = useState(false);
  const audioObjectUrls = useRef<string[]>([]);

  // Load Web Speech voices on mount + history
  useEffect(() => {
    setHistory(getHistory());
    if (isWebSpeechAvailable()) {
      loadWebSpeechVoices().then((webVoices) => {
        if (webVoices.length === 0) return;
        setVoices((prev) => {
          // Merge + dedupe by id, prepend Web Speech voices
          const seen = new Set(prev.map((v) => v.id));
          const merged = [...webVoices.filter((v) => !seen.has(v.id)), ...prev];
          return merged;
        });
      });
    }
  }, []);

  // Pick a default voice once voices are loaded
  useEffect(() => {
    if (voice || voices.length === 0) return;
    // Prefer Vietnamese voice from FPT/Viettel/Google Cloud, then Google Translate, then Web Speech
    const preferOrder: Array<(v: Voice) => boolean> = [
      (v) => v.provider === "fpt" && v.language.startsWith("vi"),
      (v) => v.provider === "viettel" && v.language.startsWith("vi"),
      (v) => v.provider === "google-cloud" && v.language.startsWith("vi"),
      (v) => v.provider === "vbee" && v.language.startsWith("vi"),
      (v) => v.provider === "zalo" && v.language.startsWith("vi"),
      (v) => v.provider === "google-translate" && v.language.startsWith("vi"),
      (v) => v.provider === "web-speech" && v.language.startsWith("vi"),
      (v) => v.provider === "google-translate",
    ];
    for (const pick of preferOrder) {
      const found = voices.find(pick);
      if (found) {
        setVoice(found);
        return;
      }
    }
    setVoice(voices[0]);
  }, [voices, voice]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    const urls = audioObjectUrls.current;
    return () => {
      for (const u of urls) URL.revokeObjectURL(u);
    };
  }, []);

  const charCount = text.length;
  const overLimit = charCount > MAX_CHARS;

  const detectLang = useCallback(async () => {
    if (!text.trim()) return;
    setDetecting(true);
    try {
      const res = await fetch("/api/detect-language", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as { language: string };
      const code = data.language || "all";
      setLanguage(code);
      // Auto-pick a voice for the detected language
      const candidate =
        voices.find(
          (v) =>
            v.language.toLowerCase().startsWith(code.toLowerCase()) &&
            v.provider !== "web-speech"
        ) ||
        voices.find((v) =>
          v.language.toLowerCase().startsWith(code.toLowerCase())
        );
      if (candidate) setVoice(candidate);
    } catch (e) {
      console.error(e);
    } finally {
      setDetecting(false);
    }
  }, [text, voices]);

  const onPreview = useCallback(() => {
    if (!voice || !text.trim()) return;
    if (voice.provider !== "web-speech") {
      // Fallback: play a short snippet via Web Speech for preview
      const webVoice = voices.find(
        (v) =>
          v.provider === "web-speech" && v.language.startsWith(voice.language)
      );
      if (webVoice) {
        setStatus("speaking");
        playWebSpeech({
          text: text.slice(0, 200),
          voice: webVoice,
          speed,
          pitch,
          volume,
          onEnd: () => setStatus("idle"),
          onError: (e) => {
            setError(e.message);
            setStatus("error");
          },
        });
        return;
      }
      // Otherwise, generate via server
      onGenerate();
      return;
    }
    setStatus("speaking");
    playWebSpeech({
      text,
      voice,
      speed,
      pitch,
      volume,
      onEnd: () => setStatus("idle"),
      onError: (e) => {
        setError(e.message);
        setStatus("error");
      },
    });
  }, [voice, text, speed, pitch, volume, voices]); // eslint-disable-line react-hooks/exhaustive-deps

  const onGenerate = useCallback(async () => {
    if (!voice || !text.trim()) return;
    setError(null);
    if (voice.provider === "web-speech") {
      onPreview();
      return;
    }
    setStatus("loading");
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          voiceId: voice.id,
          speed,
          pitch,
          volume,
          format: "mp3",
        }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error || `Lỗi server (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      audioObjectUrls.current.push(url);
      setAudioUrl(url);
      setStatus("ready");
      // Persist in history (audio as base64 for cross-reload listening)
      let audioBase64: string | undefined;
      try {
        if (blob.size < 1.5 * 1024 * 1024) {
          audioBase64 = await blobToBase64(blob);
        }
      } catch {
        // ignore
      }
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: Date.now(),
        voiceId: voice.id,
        voiceName: voice.name,
        provider: voice.provider,
        text,
        speed,
        pitch,
        contentType: "audio/mpeg",
        audioUrl: url,
        audioBase64,
        sizeBytes: blob.size,
        status: "ready",
      };
      setHistory(pushHistory(entry));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus("error");
    }
  }, [voice, text, speed, pitch, volume, onPreview]);

  const stopPreview = useCallback(() => {
    stopWebSpeech();
    setStatus("idle");
  }, []);

  const copyText = useCallback(async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* ignore */
    }
  }, [text]);

  const filename = useMemo(() => {
    if (!voice) return "tts.mp3";
    const t = text
      .slice(0, 30)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase();
    return `${t || "tts"}-${voice.provider}.mp3`;
  }, [text, voice]);

  return (
    <section id="studio" className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="rounded-3xl border border-card-border bg-card shadow-xl overflow-hidden">
        {/* Top bar — feature pills + provider status */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-card-border bg-muted/30">
          <div className="flex flex-wrap gap-1.5">
            <a
              href="#srt"
              className="text-xs px-2.5 py-1 rounded-full border border-card-border bg-card hover:bg-muted/50"
            >
              Lồng tiếng từ SRT (Beta)
            </a>
            <a
              href="#multi-voice"
              className="text-xs px-2.5 py-1 rounded-full border border-card-border bg-card hover:bg-muted/50"
            >
              Multi-Voice TTS · NEW
            </a>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-fg">
            <span className="hidden sm:inline">Provider sẵn sàng:</span>
            <div className="flex flex-wrap gap-1">
              <ProviderPill name="Web Speech" enabled={true} />
              {providers
                .filter((p) => !p.clientOnly)
                .map((p) => (
                  <ProviderPill
                    key={p.id}
                    name={
                      p.id === "google-translate"
                        ? "Google TTS"
                        : p.id === "google-cloud"
                          ? "GCloud"
                          : p.id === "fpt"
                            ? "FPT.AI"
                            : p.id === "viettel"
                              ? "Viettel"
                              : p.id === "vbee"
                                ? "VBee"
                                : p.id === "zalo"
                                  ? "Zalo"
                                  : p.name
                    }
                    enabled={p.enabled}
                  />
                ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_18rem] gap-0">
          {/* LEFT: textarea + actions */}
          <div className="p-4 sm:p-6">
            {/* Detect language */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <button
                type="button"
                onClick={detectLang}
                disabled={!text.trim() || detecting}
                className="inline-flex items-center gap-1.5 rounded-xl border border-card-border bg-card px-3 py-2 text-sm hover:bg-muted/50 disabled:opacity-50"
              >
                <ZapIcon width={14} height={14} className="text-primary" />
                {detecting ? "Đang nhận diện…" : "Nhận diện ngôn ngữ"}
              </button>
              <button
                type="button"
                onClick={copyText}
                disabled={!text}
                className="inline-flex items-center gap-1.5 rounded-xl border border-card-border bg-card px-3 py-2 text-sm hover:bg-muted/50 disabled:opacity-50"
              >
                <CopyIcon width={14} height={14} />
                <span className="hidden sm:inline">Copy</span>
              </button>
              <button
                type="button"
                onClick={() => setText("")}
                disabled={!text}
                className="inline-flex items-center gap-1.5 rounded-xl border border-card-border bg-card px-3 py-2 text-sm hover:bg-muted/50 disabled:opacity-50"
              >
                <TrashIcon width={14} height={14} />
                <span className="hidden sm:inline">Xoá</span>
              </button>
              <div className="ml-auto text-xs text-muted-fg tabular-nums">
                <span className={cn(overLimit && "text-danger")}>
                  {charCount.toLocaleString("vi-VN")}
                </span>{" "}
                / {MAX_CHARS.toLocaleString("vi-VN")} ký tự
              </div>
            </div>

            <div
              className={cn(
                "rounded-2xl border bg-background overflow-hidden",
                overLimit ? "border-danger" : "border-card-border"
              )}
            >
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Dán hoặc gõ văn bản bạn muốn chuyển thành giọng nói tại đây… (hỗ trợ tiếng Việt và 70+ ngôn ngữ khác)"
                rows={10}
                className="w-full bg-transparent p-4 text-sm sm:text-base outline-none resize-y min-h-[14rem] leading-relaxed"
              />
              <div className="border-t border-card-border bg-muted/20 px-3 py-2 text-xs text-muted-fg flex items-center gap-2">
                <span>💡</span>
                <span className="flex-1">
                  Mẹo: Hạn chế xuống dòng liên tục và thêm dấu câu đầy đủ để
                  giọng đọc mạch lạc, tự nhiên hơn.
                </span>
              </div>
            </div>

            {error && (
              <div className="mt-3 rounded-xl border border-danger/30 bg-danger/10 text-danger text-sm p-3">
                {error}
              </div>
            )}

            {/* Action buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {status === "speaking" ? (
                <button
                  type="button"
                  onClick={stopPreview}
                  className="inline-flex items-center gap-2 rounded-xl bg-card border border-card-border px-4 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  <StopIcon width={14} height={14} />
                  Dừng phát
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onPreview}
                  disabled={!text.trim() || !voice || overLimit}
                  className="inline-flex items-center gap-2 rounded-xl bg-card border border-card-border px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
                >
                  <PlayIcon width={14} height={14} />
                  Nghe thử
                </button>
              )}
              <button
                type="button"
                onClick={onGenerate}
                disabled={
                  !text.trim() ||
                  !voice ||
                  overLimit ||
                  status === "loading" ||
                  voice?.provider === "web-speech"
                }
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-white px-5 py-2.5 text-sm font-medium hover:opacity-90 disabled:opacity-50"
                title={
                  voice?.provider === "web-speech"
                    ? "Web Speech chỉ phát trực tiếp, không tải file. Chọn provider khác để xuất MP3."
                    : undefined
                }
              >
                <SparklesIcon width={14} height={14} />
                {status === "loading" ? "Đang tạo audio…" : "Tạo audio (MP3)"}
              </button>
              {audioUrl && (
                <a
                  href={audioUrl}
                  download={filename}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-card-border bg-card px-3 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  <DownloadIcon width={14} height={14} />
                  Tải MP3
                </a>
              )}
            </div>

            {/* Inline audio player */}
            <div className="mt-4">
              <AudioPlayer
                src={audioUrl}
                filename={filename}
                onClear={() => setAudioUrl(null)}
              />
            </div>
          </div>

          {/* RIGHT: voice config */}
          <aside className="lg:border-l border-card-border bg-muted/20 p-4 sm:p-6 space-y-4">
            <div>
              <div className="text-xs font-semibold text-muted-fg uppercase tracking-wide mb-2">
                Ngôn ngữ
              </div>
              <LanguageSelect
                voices={voices}
                value={language}
                onChange={setLanguage}
              />
            </div>
            <div>
              <div className="text-xs font-semibold text-muted-fg uppercase tracking-wide mb-2">
                Giọng đọc
              </div>
              <VoicePicker
                voices={voices}
                selected={voice}
                onChange={setVoice}
                language={language}
              />
              {voice && (
                <div className="text-[11px] text-muted-fg mt-2">
                  {voice.provider === "web-speech"
                    ? "Phát trực tiếp trong trình duyệt — không tải file."
                    : "Hỗ trợ tải MP3."}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-card-border space-y-3.5">
              <div className="text-xs font-semibold text-muted-fg uppercase tracking-wide">
                Cấu hình giọng đọc
              </div>
              <Slider
                label="Tốc độ"
                value={speed}
                min={0.5}
                max={2}
                step={0.05}
                onChange={setSpeed}
                format={(v) => `${v.toFixed(2)}×`}
              />
              <Slider
                label="Cao độ (Pitch)"
                value={pitch}
                min={-10}
                max={10}
                step={0.5}
                onChange={setPitch}
                format={(v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))}
              />
              <Slider
                label="Âm lượng"
                value={volume}
                min={0}
                max={1}
                step={0.05}
                onChange={setVolume}
                format={(v) => `${Math.round(v * 100)}%`}
              />
              <button
                type="button"
                onClick={() => {
                  setSpeed(1);
                  setPitch(0);
                  setVolume(1);
                }}
                className="w-full text-xs text-muted-fg hover:text-foreground"
              >
                Đặt lại mặc định
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* History */}
      <HistoryPanel
        items={history}
        onChange={setHistory}
        onPlay={(entry) => {
          if (entry.audioUrl) {
            setAudioUrl(entry.audioUrl);
          }
        }}
      />
    </section>
  );
}

function ProviderPill({ name, enabled }: { name: string; enabled: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium",
        enabled
          ? "bg-success/10 text-success border border-success/20"
          : "bg-muted text-muted-fg border border-card-border"
      )}
      title={enabled ? "Đã cấu hình" : "Chưa cấu hình API key"}
    >
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full",
          enabled ? "bg-success" : "bg-muted-fg"
        )}
      />
      {name}
    </span>
  );
}
