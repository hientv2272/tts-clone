"use client";

import { useEffect, useMemo, useState } from "react";
import {
  base64ToBlob,
  clearHistory,
  deleteHistory,
  type HistoryEntry,
} from "@/app/lib/history";
import { DownloadIcon, HistoryIcon, PlayIcon, TrashIcon } from "./Icons";
import { cn } from "@/app/lib/cn";

interface HistoryPanelProps {
  items: HistoryEntry[];
  onChange: (items: HistoryEntry[]) => void;
  onPlay: (entry: HistoryEntry) => void;
}

const PROVIDER_LABEL: Record<string, string> = {
  "web-speech": "Trình duyệt",
  "google-translate": "Google Translate",
  "google-cloud": "Google Cloud",
  fpt: "FPT.AI",
  viettel: "Viettel AI",
  vbee: "VBee",
  zalo: "Zalo AI",
};

function fmtTime(ts: number): string {
  return new Date(ts).toLocaleString("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fmtSize(b?: number): string {
  if (!b) return "—";
  if (b > 1024 * 1024) return `${(b / 1024 / 1024).toFixed(2)} MB`;
  return `${(b / 1024).toFixed(0)} KB`;
}

export function HistoryPanel({ items, onChange, onPlay }: HistoryPanelProps) {
  const [pageSize, setPageSize] = useState<number>(10);
  const [page, setPage] = useState(0);
  const [urlMap, setUrlMap] = useState<Record<string, string>>({});

  // Rehydrate object URLs from base64 for history items missing audioUrl
  useEffect(() => {
    const map: Record<string, string> = { ...urlMap };
    let mutated = false;
    for (const it of items) {
      if (it.audioUrl) continue;
      if (map[it.id]) continue;
      if (it.audioBase64) {
        try {
          const blob = base64ToBlob(it.audioBase64, it.contentType);
          map[it.id] = URL.createObjectURL(blob);
          mutated = true;
        } catch {
          /* ignore */
        }
      }
    }
    if (mutated) setUrlMap(map);
    // Cleanup on unmount only (do not revoke between renders)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  useEffect(() => {
    return () => {
      for (const u of Object.values(urlMap)) URL.revokeObjectURL(u);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const view = useMemo(
    () => items.slice(page * pageSize, page * pageSize + pageSize),
    [items, page, pageSize]
  );

  const getUrl = (e: HistoryEntry) => e.audioUrl || urlMap[e.id];

  return (
    <section
      id="history"
      className="mt-10 rounded-3xl border border-card-border bg-card overflow-hidden"
    >
      <header className="flex flex-wrap items-center gap-3 px-4 sm:px-6 py-3 border-b border-card-border bg-muted/30">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary">
            <HistoryIcon width={16} height={16} />
          </span>
          <h2 className="text-sm font-semibold">Lịch sử TTS</h2>
          <span className="text-xs text-muted-fg">· lưu trong trình duyệt, tự xoá sau 7 ngày</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(0);
            }}
            className="text-xs rounded-lg border border-card-border bg-card px-2 py-1.5"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (!confirm("Xoá toàn bộ lịch sử?")) return;
                clearHistory();
                onChange([]);
              }}
              className="text-xs px-3 py-1.5 rounded-lg border border-card-border hover:bg-muted/50"
            >
              Xoá tất cả
            </button>
          )}
        </div>
      </header>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-muted/40 text-xs text-muted-fg uppercase tracking-wide">
            <tr>
              <th className="text-left font-medium px-4 sm:px-6 py-2.5">#</th>
              <th className="text-left font-medium px-3 py-2.5">Thời gian</th>
              <th className="text-left font-medium px-3 py-2.5">Giọng đọc</th>
              <th className="text-left font-medium px-3 py-2.5">Nội dung</th>
              <th className="text-left font-medium px-3 py-2.5">Kích thước</th>
              <th className="text-right font-medium px-4 sm:px-6 py-2.5">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {view.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-fg">
                  Chưa có audio nào. Tạo bản đầu tiên ở phía trên ↑
                </td>
              </tr>
            )}
            {view.map((e, i) => {
              const url = getUrl(e);
              return (
                <tr
                  key={e.id}
                  className="border-t border-card-border hover:bg-muted/30"
                >
                  <td className="px-4 sm:px-6 py-2.5 text-muted-fg">
                    {page * pageSize + i + 1}
                  </td>
                  <td className="px-3 py-2.5 text-muted-fg whitespace-nowrap">
                    {fmtTime(e.createdAt)}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <div className="font-medium">{e.voiceName}</div>
                    <div className="text-xs text-muted-fg">
                      {PROVIDER_LABEL[e.provider] || e.provider} · tốc độ{" "}
                      {e.speed.toFixed(2)}×
                    </div>
                  </td>
                  <td className="px-3 py-2.5 max-w-[18rem]">
                    <div className="truncate" title={e.text}>
                      {e.text}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-muted-fg whitespace-nowrap">
                    {fmtSize(e.sizeBytes)}
                  </td>
                  <td className="px-4 sm:px-6 py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onPlay({ ...e, audioUrl: url })}
                        disabled={!url}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-muted disabled:opacity-40"
                        aria-label="Phát"
                      >
                        <PlayIcon width={14} height={14} />
                      </button>
                      {url && (
                        <a
                          href={url}
                          download={`tts-${e.id}.mp3`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-muted"
                          aria-label="Tải MP3"
                        >
                          <DownloadIcon width={14} height={14} />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (!confirm("Xoá bản ghi này?")) return;
                          onChange(deleteHistory(e.id));
                        }}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-muted hover:text-danger"
                        aria-label="Xoá"
                      >
                        <TrashIcon width={14} height={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {items.length > pageSize && (
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-t border-card-border text-sm">
          <div className="text-muted-fg">
            Trang {page + 1} / {pages} · {items.length} mục
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className={cn(
                "px-3 py-1.5 rounded-lg border border-card-border",
                page === 0 ? "opacity-40" : "hover:bg-muted"
              )}
            >
              ← Trước
            </button>
            <button
              type="button"
              disabled={page >= pages - 1}
              onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
              className={cn(
                "px-3 py-1.5 rounded-lg border border-card-border",
                page >= pages - 1 ? "opacity-40" : "hover:bg-muted"
              )}
            >
              Sau →
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
