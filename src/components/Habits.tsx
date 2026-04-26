"use client";

import { useState } from "react";
import { Plus, Flame, Trash2, Target } from "lucide-react";
import { useLocalState } from "@/lib/storage";
import { dateKey } from "@/lib/utils";
import { Card } from "./Card";
import { cn } from "@/lib/utils";

type Habit = { id: string; name: string; emoji: string; log: string[] };

function streak(log: string[]) {
  if (!log.length) return 0;
  const set = new Set(log);
  let n = 0;
  const d = new Date();
  while (set.has(dateKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

const last7 = () => {
  const out: string[] = [];
  const d = new Date();
  for (let i = 6; i >= 0; i--) {
    const x = new Date(d);
    x.setDate(d.getDate() - i);
    out.push(dateKey(x));
  }
  return out;
};

export function Habits() {
  const [habits, setHabits] = useLocalState<Habit[]>("habits", [
    { id: "1", name: "Drink water", emoji: "💧", log: [] },
    { id: "2", name: "Exercise", emoji: "🏃", log: [] },
    { id: "3", name: "Read", emoji: "📚", log: [] },
  ]);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("✨");
  const days = last7();
  const today = dateKey();

  function add() {
    const n = name.trim();
    if (!n) return;
    setHabits((prev) => [...prev, { id: crypto.randomUUID(), name: n, emoji, log: [] }]);
    setName("");
    setEmoji("✨");
  }

  function toggle(id: string, day: string) {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? {
              ...h,
              log: h.log.includes(day) ? h.log.filter((d) => d !== day) : [...h.log, day],
            }
          : h
      )
    );
  }

  function remove(id: string) {
    setHabits((prev) => prev.filter((h) => h.id !== id));
  }

  return (
    <Card title="Habits" icon={<Target className="h-4 w-4" />}>
      <div className="space-y-3">
        {habits.map((h) => {
          const s = streak(h.log);
          return (
            <div key={h.id} className="group rounded-lg bg-white/[0.02] p-2">
              <div className="mb-2 flex items-center gap-2">
                <span className="text-xl">{h.emoji}</span>
                <span className="flex-1 text-sm font-medium">{h.name}</span>
                {s > 0 && (
                  <span className="flex items-center gap-1 rounded-full bg-orange-500/20 px-2 py-0.5 text-xs text-orange-300">
                    <Flame className="h-3 w-3" />
                    {s}
                  </span>
                )}
                <button
                  onClick={() => remove(h.id)}
                  className="opacity-0 transition group-hover:opacity-100"
                  aria-label="remove"
                >
                  <Trash2 className="h-3.5 w-3.5 text-[var(--muted)] hover:text-[var(--bad)]" />
                </button>
              </div>
              <div className="flex gap-1">
                {days.map((d) => {
                  const done = h.log.includes(d);
                  const isToday = d === today;
                  return (
                    <button
                      key={d}
                      onClick={() => toggle(h.id, d)}
                      className={cn(
                        "h-7 flex-1 rounded transition",
                        done
                          ? "bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)]"
                          : "bg-white/5 hover:bg-white/10",
                        isToday && !done && "ring-1 ring-[var(--accent)]/50"
                      )}
                      title={d}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={emoji}
          onChange={(e) => setEmoji(e.target.value)}
          maxLength={2}
          className="w-12 rounded-lg bg-white/5 px-2 py-2 text-center text-sm"
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="New habit"
          className="min-w-0 flex-1 rounded-lg bg-white/5 px-3 py-2 text-sm placeholder:text-[var(--muted)]"
        />
        <button
          onClick={add}
          className="rounded-lg bg-[var(--accent)]/80 px-3 py-2 text-black transition hover:bg-[var(--accent)]"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </Card>
  );
}
