"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Timer } from "lucide-react";
import { Card } from "./Card";
import { useLocalState } from "@/lib/storage";
import { cn } from "@/lib/utils";

type Mode = "focus" | "short" | "long";
const DURATIONS: Record<Mode, number> = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
const LABEL: Record<Mode, string> = { focus: "Focus", short: "Short Break", long: "Long Break" };

export function Pomodoro() {
  const [mode, setMode] = useState<Mode>("focus");
  const [secs, setSecs] = useState(DURATIONS.focus);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useLocalState<number>("pomos", 0);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    tickRef.current = window.setInterval(() => {
      setSecs((s) => {
        if (s <= 1) {
          setRunning(false);
          if (mode === "focus") setCompleted((c) => c + 1);
          if (typeof window !== "undefined" && "Notification" in window) {
            if (Notification.permission === "granted") {
              new Notification(`${LABEL[mode]} complete`, {
                body: mode === "focus" ? "Take a break!" : "Back to work!",
              });
            }
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [running, mode, setCompleted]);

  function setModeAndReset(m: Mode) {
    setMode(m);
    setSecs(DURATIONS[m]);
    setRunning(false);
  }

  function reset() {
    setSecs(DURATIONS[mode]);
    setRunning(false);
  }

  function toggle() {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    setRunning((r) => !r);
  }

  const m = Math.floor(secs / 60);
  const s = secs % 60;
  const pct = ((DURATIONS[mode] - secs) / DURATIONS[mode]) * 100;

  return (
    <Card
      title="Focus Timer"
      icon={<Timer className="h-4 w-4" />}
      action={
        <span className="text-xs text-[var(--muted)]">{completed} done</span>
      }
    >
      <div className="flex gap-1 rounded-lg bg-white/5 p-1">
        {(["focus", "short", "long"] as Mode[]).map((mm) => (
          <button
            key={mm}
            onClick={() => setModeAndReset(mm)}
            className={cn(
              "flex-1 rounded-md px-2 py-1 text-xs transition",
              mode === mm
                ? "bg-[var(--accent)]/30 text-white"
                : "text-[var(--muted)] hover:text-white"
            )}
          >
            {LABEL[mm]}
          </button>
        ))}
      </div>
      <div className="my-6 text-center">
        <div className="font-mono text-6xl font-light tabular-nums">
          {String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
        </div>
        <div className="mx-auto mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <div className="flex justify-center gap-2">
        <button
          onClick={toggle}
          className={cn(
            "relative flex h-12 w-12 items-center justify-center rounded-full transition",
            running
              ? "bg-[var(--accent-2)]/30 pulse-ring"
              : "bg-[var(--accent)]/30 hover:bg-[var(--accent)]/50"
          )}
        >
          {running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 pl-0.5" />}
        </button>
        <button
          onClick={reset}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 hover:bg-white/10"
          aria-label="reset"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </Card>
  );
}
