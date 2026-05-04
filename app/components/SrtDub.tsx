"use client";

import { useState } from "react";
import type { Voice } from "@/app/lib/providers/types";
import { DownloadIcon, FileTextIcon, SparklesIcon, UploadIcon } from "./Icons";
import { VoicePicker } from "./VoicePicker";
import { AudioPlayer } from "./AudioPlayer";
import { Slider } from "./Slider";

interface SrtDubProps {
  voices: Voice[];
}

const SAMPLE_SRT = `1
00:00:01,000 --> 00:00:04,000
Xin chào, đây là bản demo lồng tiếng từ file SRT.

2
00:00:05,000 --> 00:00:08,000
Hệ thống sẽ đọc từng câu trong file phụ đề.

3
00:00:09,000 --> 00:00:12,000
Sau đó ghép thành một file MP3 duy nhất.`;

export function SrtDub({ voices }: SrtDubProps) {
  const [srt, setSrt] = useState<string>(SAMPLE_SRT);
  const [voice, setVoice] = useState<Voice | null>(null);
  const [speed, setSpeed] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    f.text().then((t) => setSrt(t));
  };

  const generate = async () => {
    setError(null);
    if (!voice) {
      setError("Hãy chọn giọng đọc.");
      return;
    }
    if (voice.provider === "web-speech") {
      setError("Web Speech không hỗ trợ tải file. Chọn provider server-side.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/srt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ srt, voiceId: voice.id, speed }),
      });
      const data = (await res.json()) as
        | { audioBase64: string; contentType: string; cues: unknown[] }
        | { error: string };
      if (!res.ok || "error" in data) {
        throw new Error(("error" in data && data.error) || `Lỗi (${res.status})`);
      }
      const bytes = Uint8Array.from(atob(data.audioBase64), (c) => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: data.contentType });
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
    <section id="srt" className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="rounded-3xl border border-card-border bg-card overflow-hidden">
        <header className="flex items-center gap-3 px-4 sm:px-6 py-4 border-b border-card-border bg-muted/30">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent text-white">
            <FileTextIcon width={18} height={18} />
          </span>
          <div className="flex-1">
            <h2 className="text-base sm:text-lg font-semibold flex items-center gap-2">
              Lồng tiếng từ file SRT
              <span className="text-[10px] uppercase tracking-wide bg-warning/20 text-warning rounded px-1.5 py-0.5">
                BETA
              </span>
            </h2>
            <p className="text-xs text-muted-fg">
              Upload file phụ đề SRT, hệ thống đọc từng câu rồi ghép thành 1 file MP3.
            </p>
          </div>
        </header>
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[1fr_18rem] gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-card-border bg-background px-3 py-2 text-sm cursor-pointer hover:bg-muted/40">
                <UploadIcon width={14} height={14} />
                Upload .srt
                <input
                  type="file"
                  accept=".srt,text/plain"
                  className="hidden"
                  onChange={onUpload}
                />
              </label>
              <button
                type="button"
                onClick={() => setSrt(SAMPLE_SRT)}
                className="text-xs text-muted-fg hover:text-foreground"
              >
                Khôi phục mẫu
              </button>
              <span className="ml-auto text-xs text-muted-fg">
                {srt.length.toLocaleString("vi-VN")} ký tự
              </span>
            </div>
            <textarea
              value={srt}
              onChange={(e) => setSrt(e.target.value)}
              rows={14}
              className="w-full rounded-2xl border border-card-border bg-background p-3 sm:p-4 text-xs sm:text-sm font-mono outline-none resize-y"
              placeholder="1\n00:00:01,000 --> 00:00:04,000\nNội dung phụ đề..."
            />
            {error && (
              <div className="mt-3 rounded-xl border border-danger/30 bg-danger/10 text-danger text-sm p-3">
                {error}
              </div>
            )}
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={generate}
                disabled={loading || !srt.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-white px-5 py-2.5 text-sm font-medium hover:opacity-90 disabled:opacity-50"
              >
                <SparklesIcon width={14} height={14} />
                {loading ? "Đang lồng tiếng…" : "Tạo audio từ SRT"}
              </button>
              {audioUrl && (
                <a
                  href={audioUrl}
                  download="srt-dubbing.mp3"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-card-border px-3 py-2.5 text-sm font-medium hover:bg-muted"
                >
                  <DownloadIcon width={14} height={14} />
                  Tải MP3
                </a>
              )}
            </div>
            <div className="mt-3">
              <AudioPlayer
                src={audioUrl}
                filename="srt-dubbing.mp3"
                onClear={() => setAudioUrl(null)}
              />
            </div>
          </div>
          <aside className="space-y-3">
            <div>
              <div className="text-xs font-semibold text-muted-fg uppercase tracking-wide mb-2">
                Giọng đọc
              </div>
              <VoicePicker
                voices={voices.filter((v) => v.provider !== "web-speech")}
                selected={voice}
                onChange={setVoice}
                language="all"
              />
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
          </aside>
        </div>
      </div>
    </section>
  );
}
