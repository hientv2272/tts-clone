"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Voice } from "@/app/lib/providers/types";
import { ChevronDownIcon, VoiceIcon } from "./Icons";
import { cn } from "@/app/lib/cn";

interface VoicePickerProps {
  voices: Voice[];
  selected: Voice | null;
  onChange: (v: Voice) => void;
  language: string; // BCP-47 language filter, "all" or e.g. "vi"
  disabled?: boolean;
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

const PROVIDER_COLOR: Record<string, string> = {
  "web-speech": "bg-slate-500",
  "google-translate": "bg-blue-500",
  "google-cloud": "bg-emerald-500",
  fpt: "bg-orange-500",
  viettel: "bg-red-500",
  vbee: "bg-purple-500",
  zalo: "bg-sky-500",
};

export function VoicePicker({
  voices,
  selected,
  onChange,
  language,
  disabled,
}: VoicePickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return voices.filter((v) => {
      if (language !== "all" && !v.language.toLowerCase().startsWith(language.toLowerCase()))
        return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.languageLabel.toLowerCase().includes(q) ||
        (v.accent || "").toLowerCase().includes(q)
      );
    });
  }, [voices, query, language]);

  const groups = useMemo(() => {
    const m = new Map<string, Voice[]>();
    for (const v of filtered) {
      const arr = m.get(v.provider) || [];
      arr.push(v);
      m.set(v.provider, arr);
    }
    return Array.from(m.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={disabled}
        className={cn(
          "w-full flex items-center justify-between gap-2 rounded-xl border border-card-border bg-card px-3 py-2.5 text-left text-sm",
          "hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed",
          open && "ring-2 ring-ring/50"
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-muted text-muted-fg shrink-0">
            <VoiceIcon width={14} height={14} />
          </span>
          <div className="min-w-0">
            {selected ? (
              <>
                <div className="truncate font-medium">{selected.name}</div>
                <div className="text-xs text-muted-fg flex items-center gap-2 truncate">
                  <span
                    className={cn(
                      "inline-block w-1.5 h-1.5 rounded-full shrink-0",
                      PROVIDER_COLOR[selected.provider] || "bg-slate-500"
                    )}
                  />
                  <span className="truncate">
                    {PROVIDER_LABEL[selected.provider] || selected.provider} ·{" "}
                    {selected.languageLabel}
                  </span>
                </div>
              </>
            ) : (
              <span className="text-muted-fg">Chọn giọng đọc…</span>
            )}
          </div>
        </div>
        <ChevronDownIcon
          width={16}
          height={16}
          className={cn(
            "text-muted-fg shrink-0 transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="absolute z-50 mt-2 w-full sm:w-[28rem] max-w-[calc(100vw-2rem)] right-0 sm:right-auto rounded-xl border border-card-border bg-card shadow-xl overflow-hidden">
          <div className="p-2 border-b border-card-border">
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo tên, ngôn ngữ, vùng miền…"
              className="w-full rounded-lg bg-muted px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/50"
            />
          </div>
          <div className="max-h-72 overflow-y-auto scrollbar-thin">
            {groups.length === 0 && (
              <div className="p-6 text-center text-sm text-muted-fg">
                Không tìm thấy giọng phù hợp.
              </div>
            )}
            {groups.map(([provider, list]) => (
              <div key={provider}>
                <div className="sticky top-0 bg-card/95 backdrop-blur px-3 py-1.5 text-xs font-medium text-muted-fg uppercase tracking-wide flex items-center gap-2 border-b border-card-border">
                  <span
                    className={cn(
                      "inline-block w-1.5 h-1.5 rounded-full",
                      PROVIDER_COLOR[provider] || "bg-slate-500"
                    )}
                  />
                  {PROVIDER_LABEL[provider] || provider}
                  <span className="ml-auto text-[11px] text-muted-fg/70">
                    {list.length}
                  </span>
                </div>
                {list.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      onChange(v);
                      setOpen(false);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-2 text-sm hover:bg-muted/60 flex items-center justify-between gap-2",
                      selected?.id === v.id && "bg-muted/60"
                    )}
                  >
                    <div className="min-w-0">
                      <div className="truncate flex items-center gap-2">
                        <span className="font-medium">{v.name}</span>
                        {v.premium && (
                          <span className="text-[10px] uppercase tracking-wide bg-gradient-to-r from-primary to-accent text-white rounded px-1.5 py-0.5">
                            HD
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-fg truncate">
                        {v.languageLabel}
                        {v.accent ? ` · ${v.accent}` : ""}
                      </div>
                    </div>
                    <div className="text-[11px] text-muted-fg shrink-0">
                      {v.gender === "female"
                        ? "♀"
                        : v.gender === "male"
                          ? "♂"
                          : "·"}
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
