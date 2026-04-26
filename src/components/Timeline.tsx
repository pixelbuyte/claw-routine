"use client";

import { useEffect, useState } from "react";
import { useLocalState } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Block = { id: string; start: string; end: string; title: string; emoji: string; color: string };

function toMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function Timeline() {
  const [blocks] = useLocalState<Block[]>("schedule", []);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const cur = new Date().getHours() * 60 + new Date().getMinutes();
  const startDay = 6 * 60;
  const endDay = 24 * 60;
  const span = endDay - startDay;

  return (
    <div key={tick} className="glass relative h-12 overflow-hidden rounded-xl">
      <div className="absolute inset-x-2 top-1/2 h-px -translate-y-1/2 bg-white/10" />
      {blocks.map((b) => {
        const s = toMin(b.start);
        const e = toMin(b.end);
        if (e <= startDay || s >= endDay) return null;
        const left = ((Math.max(s, startDay) - startDay) / span) * 100;
        const width = ((Math.min(e, endDay) - Math.max(s, startDay)) / span) * 100;
        return (
          <div
            key={b.id}
            className={cn("absolute top-2 h-8 rounded bg-gradient-to-br opacity-80", b.color)}
            style={{ left: `${left}%`, width: `${width}%` }}
            title={`${b.start}–${b.end} ${b.title}`}
          />
        );
      })}
      {cur >= startDay && cur <= endDay && (
        <div
          className="absolute top-0 h-full w-0.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
          style={{ left: `${((cur - startDay) / span) * 100}%` }}
        />
      )}
      <div className="absolute inset-x-0 bottom-0.5 flex justify-between px-2 text-[9px] text-[var(--muted)]">
        {[6, 9, 12, 15, 18, 21, 24].map((h) => (
          <span key={h}>{h}:00</span>
        ))}
      </div>
    </div>
  );
}
