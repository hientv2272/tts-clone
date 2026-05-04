"use client";

import { useEffect, useRef, useState } from "react";
import {
  DownloadIcon,
  PauseIcon,
  PlayIcon,
  StopIcon,
  TrashIcon,
} from "./Icons";
import { cn } from "@/app/lib/cn";

interface AudioPlayerProps {
  src: string | null;
  filename?: string;
  onClear?: () => void;
}

function fmt(t: number): string {
  if (!isFinite(t) || t < 0) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function AudioPlayer({ src, filename, onClear }: AudioPlayerProps) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    setPlaying(false);
    setTime(0);
    setDuration(0);
    if (src) {
      ref.current.load();
    }
  }, [src]);

  const toggle = () => {
    const a = ref.current;
    if (!a || !src) return;
    if (a.paused) a.play();
    else a.pause();
  };
  const stop = () => {
    const a = ref.current;
    if (!a) return;
    a.pause();
    a.currentTime = 0;
  };
  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const a = ref.current;
    if (!a) return;
    a.currentTime = Number(e.target.value);
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-card-border bg-card p-3 sm:p-4 flex items-center gap-3",
        !src && "opacity-60"
      )}
    >
      <button
        type="button"
        onClick={toggle}
        disabled={!src}
        aria-label={playing ? "Tạm dừng" : "Phát"}
        className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-gradient-to-br from-primary to-accent text-white disabled:cursor-not-allowed disabled:opacity-60 hover:opacity-90 transition shrink-0"
      >
        {playing ? <PauseIcon width={18} height={18} /> : <PlayIcon width={18} height={18} />}
      </button>
      <button
        type="button"
        onClick={stop}
        disabled={!src}
        aria-label="Dừng"
        className="inline-flex items-center justify-center w-9 h-9 rounded-full text-muted-fg hover:bg-muted disabled:opacity-50"
      >
        <StopIcon width={14} height={14} />
      </button>
      <div className="flex-1 min-w-0">
        <input
          type="range"
          min={0}
          max={Math.max(0.01, duration)}
          step={0.01}
          value={time}
          onChange={seek}
          disabled={!src}
          className="w-full h-1.5"
        />
        <div className="flex justify-between text-[11px] text-muted-fg mt-1 tabular-nums">
          <span>{fmt(time)}</span>
          <span>{fmt(duration)}</span>
        </div>
      </div>
      {src && (
        <a
          href={src}
          download={filename || "tts.mp3"}
          className="inline-flex items-center gap-1.5 rounded-xl border border-card-border bg-card px-3 py-2 text-xs font-medium hover:bg-muted shrink-0"
        >
          <DownloadIcon width={14} height={14} />
          <span className="hidden sm:inline">Tải MP3</span>
        </a>
      )}
      {onClear && src && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Xoá audio"
          className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-muted-fg hover:bg-muted hover:text-danger shrink-0"
        >
          <TrashIcon width={14} height={14} />
        </button>
      )}
      <audio
        ref={ref}
        src={src ?? undefined}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime((e.target as HTMLAudioElement).currentTime)}
        onLoadedMetadata={(e) =>
          setDuration((e.target as HTMLAudioElement).duration || 0)
        }
        preload="metadata"
        className="hidden"
      />
    </div>
  );
}
