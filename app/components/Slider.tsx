"use client";

import { cn } from "@/app/lib/cn";

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  className?: string;
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
  className,
}: SliderProps) {
  const display = format ? format(value) : value.toFixed(2);
  return (
    <label className={cn("block", className)}>
      <div className="flex items-center justify-between text-xs font-medium text-muted-fg mb-1.5">
        <span>{label}</span>
        <span className="tabular-nums text-foreground">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5"
      />
    </label>
  );
}
