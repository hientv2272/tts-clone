"use client";

import { useMemo } from "react";
import type { Voice } from "@/app/lib/providers/types";
import { LanguageIcon } from "./Icons";

interface LanguageSelectProps {
  voices: Voice[];
  value: string;
  onChange: (v: string) => void;
}

export function LanguageSelect({
  voices,
  value,
  onChange,
}: LanguageSelectProps) {
  const options = useMemo(() => {
    const m = new Map<string, string>();
    for (const v of voices) {
      const code = v.language.split("-")[0];
      if (!m.has(code)) m.set(code, v.languageLabel);
    }
    return [
      { code: "all", label: "Tất cả ngôn ngữ" },
      ...Array.from(m.entries())
        .map(([code, label]) => ({ code, label }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    ];
  }, [voices]);

  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-fg">
        <LanguageIcon width={16} height={16} />
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-card-border bg-card pl-9 pr-9 py-2.5 text-sm font-medium hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-ring/50"
      >
        {options.map((o) => (
          <option key={o.code} value={o.code}>
            {o.label}
          </option>
        ))}
      </select>
      <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-muted-fg">
        <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
    </div>
  );
}
