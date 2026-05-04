"use client";

import { useEffect, useState } from "react";
import type { Voice } from "@/app/lib/providers/types";
import { DownloadIcon, PlusIcon, SparklesIcon, TrashIcon, UsersIcon } from "./Icons";
import { VoicePicker } from "./VoicePicker";
import { AudioPlayer } from "./AudioPlayer";

interface MultiVoiceProps {
  voices: Voice[];
}

interface Line {
  id: string;
  speaker: string;
  voiceId: string;
  text: string;
}

const DEFAULT_LINES: Omit<Line, "voiceId">[] = [
  { id: "1", speaker: "A", text: "Xin chào, hôm nay bạn thế nào?" },
  { id: "2", speaker: "B", text: "Mình ổn, cảm ơn bạn. Còn bạn thì sao?" },
  { id: "3", speaker: "A", text: "Mình rất vui, vừa hoàn thành dự án!" },
];

export function MultiVoice({ voices }: MultiVoiceProps) {
  const [lines, setLines] = useState<Line[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  // Initialize: assign different default voices to A/B
  useEffect(() => {
    if (lines.length > 0 || voices.length === 0) return;
    const downloadable = voices.filter((v) => v.provider !== "web-speech");
    if (downloadable.length === 0) return;
    const female =
      downloadable.find((v) => v.gender === "female") || downloadable[0];
    const male =
      downloadable.find(
        (v) => v.gender === "male" && v.provider === female.provider
      ) ||
      downloadable.find((v) => v.gender === "male") ||
      downloadable[1] ||
      downloadable[0];
    setLines(
      DEFAULT_LINES.map((l) => ({
        ...l,
        voiceId: l.speaker === "A" ? female.id : male.id,
      }))
    );
  }, [voices, lines.length]);

  const updateLine = (id: string, patch: Partial<Line>) =>
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const addLine = () => {
    const last = lines[lines.length - 1];
    setLines((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).slice(2, 8),
        speaker: last ? (last.speaker === "A" ? "B" : "A") : "A",
        voiceId: last?.voiceId || voices[0]?.id || "",
        text: "",
      },
    ]);
  };

  const removeLine = (id: string) =>
    setLines((prev) => prev.filter((l) => l.id !== id));

  const generate = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/multi-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: lines
            .filter((l) => l.text.trim())
            .map((l) => ({
              speaker: l.speaker,
              voiceId: l.voiceId,
              text: l.text,
            })),
        }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error || `Lỗi server (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return url;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="multi-voice"
      className="max-w-6xl mx-auto px-4 sm:px-6 py-10"
    >
      <div className="rounded-3xl border border-card-border bg-card overflow-hidden">
        <header className="flex items-center gap-3 px-4 sm:px-6 py-4 border-b border-card-border bg-muted/30">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent text-white">
            <UsersIcon width={18} height={18} />
          </span>
          <div className="flex-1">
            <h2 className="text-base sm:text-lg font-semibold flex items-center gap-2">
              Multi-Voice TTS
              <span className="text-[10px] uppercase tracking-wide bg-primary/15 text-primary rounded px-1.5 py-0.5">
                NEW
              </span>
            </h2>
            <p className="text-xs text-muted-fg">
              Hội thoại đa giọng — mỗi nhân vật một giọng đọc khác nhau, ghép thành 1 file.
            </p>
          </div>
        </header>
        <div className="p-4 sm:p-6 space-y-3">
          {lines.map((line, i) => (
            <div
              key={line.id}
              className="rounded-2xl border border-card-border bg-background p-3 sm:p-4 grid grid-cols-1 md:grid-cols-[6rem_18rem_1fr_auto] gap-3 items-start"
            >
              <input
                type="text"
                value={line.speaker}
                onChange={(e) => updateLine(line.id, { speaker: e.target.value })}
                placeholder="Nhân vật"
                className="rounded-lg bg-card border border-card-border px-3 py-2 text-sm font-medium"
              />
              <VoicePicker
                voices={voices.filter((v) => v.provider !== "web-speech")}
                selected={voices.find((v) => v.id === line.voiceId) || null}
                onChange={(v) => updateLine(line.id, { voiceId: v.id })}
                language="all"
              />
              <textarea
                value={line.text}
                onChange={(e) => updateLine(line.id, { text: e.target.value })}
                placeholder={`Nội dung của ${line.speaker || "nhân vật " + (i + 1)}…`}
                rows={2}
                className="rounded-lg bg-card border border-card-border px-3 py-2 text-sm resize-y"
              />
              <button
                type="button"
                onClick={() => removeLine(line.id)}
                disabled={lines.length <= 1}
                className="self-stretch md:self-start inline-flex items-center justify-center w-9 h-9 rounded-lg text-muted-fg hover:bg-muted hover:text-danger disabled:opacity-30"
                aria-label="Xoá dòng"
              >
                <TrashIcon width={14} height={14} />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addLine}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-card-border py-3 text-sm font-medium text-muted-fg hover:bg-muted/40 hover:text-foreground"
          >
            <PlusIcon width={16} height={16} /> Thêm dòng hội thoại
          </button>

          {error && (
            <div className="rounded-xl border border-danger/30 bg-danger/10 text-danger text-sm p-3">
              {error}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={generate}
              disabled={loading || !lines.some((l) => l.text.trim())}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-white px-5 py-2.5 text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              <SparklesIcon width={14} height={14} />
              {loading ? "Đang tạo hội thoại…" : "Tạo hội thoại MP3"}
            </button>
            {audioUrl && (
              <a
                href={audioUrl}
                download="multi-voice.mp3"
                className="inline-flex items-center gap-1.5 rounded-xl border border-card-border px-3 py-2.5 text-sm font-medium hover:bg-muted"
              >
                <DownloadIcon width={14} height={14} />
                Tải MP3
              </a>
            )}
          </div>

          <AudioPlayer
            src={audioUrl}
            filename="multi-voice.mp3"
            onClear={() => setAudioUrl(null)}
          />
        </div>
      </div>
    </section>
  );
}
