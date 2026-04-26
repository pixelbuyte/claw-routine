"use client";

import { useEffect, useState } from "react";
import { CalendarClock, Plus, Trash2, GripVertical, Edit3, Check, X } from "lucide-react";
import { useLocalState } from "@/lib/storage";
import { Card } from "./Card";
import { cn } from "@/lib/utils";

type Block = {
  id: string;
  start: string; // "HH:MM"
  end: string;
  title: string;
  emoji: string;
  color: string;
};

const COLORS = [
  "from-violet-500/40 to-fuchsia-500/40",
  "from-sky-500/40 to-cyan-500/40",
  "from-emerald-500/40 to-teal-500/40",
  "from-amber-500/40 to-orange-500/40",
  "from-rose-500/40 to-pink-500/40",
  "from-indigo-500/40 to-blue-500/40",
];

const DEFAULT: Block[] = [
  { id: "1", start: "07:00", end: "07:30", title: "Wake + stretch", emoji: "☀️", color: COLORS[3] },
  { id: "2", start: "07:30", end: "08:00", title: "Coffee + plan day", emoji: "☕", color: COLORS[3] },
  { id: "3", start: "08:00", end: "09:00", title: "Deep work — priority project", emoji: "🎯", color: COLORS[0] },
  { id: "4", start: "09:00", end: "10:30", title: "Build / code", emoji: "💻", color: COLORS[1] },
  { id: "5", start: "10:30", end: "11:00", title: "Walk / break", emoji: "🚶", color: COLORS[2] },
  { id: "6", start: "11:00", end: "12:30", title: "Build / code", emoji: "💻", color: COLORS[1] },
  { id: "7", start: "12:30", end: "13:30", title: "Lunch + chill", emoji: "🍽️", color: COLORS[3] },
  { id: "8", start: "13:30", end: "15:00", title: "Learn — read / docs", emoji: "📚", color: COLORS[5] },
  { id: "9", start: "15:00", end: "16:30", title: "Side project", emoji: "🛠️", color: COLORS[0] },
  { id: "10", start: "16:30", end: "17:30", title: "Workout", emoji: "💪", color: COLORS[2] },
  { id: "11", start: "17:30", end: "19:00", title: "Free / hobby", emoji: "🎮", color: COLORS[4] },
  { id: "12", start: "19:00", end: "20:00", title: "Dinner", emoji: "🍜", color: COLORS[3] },
  { id: "13", start: "20:00", end: "22:00", title: "Read / wind down", emoji: "📖", color: COLORS[5] },
  { id: "14", start: "22:00", end: "23:00", title: "Reflect + journal", emoji: "📝", color: COLORS[4] },
];

function toMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function fmt(mins: number) {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function nowMin() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

export function Schedule() {
  const [blocks, setBlocks] = useLocalState<Block[]>("schedule", DEFAULT);
  const [tick, setTick] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const sorted = [...blocks].sort((a, b) => toMin(a.start) - toMin(b.start));
  const cur = nowMin();
  const active = sorted.find((b) => cur >= toMin(b.start) && cur < toMin(b.end));
  const upcoming = sorted.find((b) => toMin(b.start) > cur);

  function update(id: string, patch: Partial<Block>) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  function remove(id: string) {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  }

  function add(b: Omit<Block, "id">) {
    setBlocks((prev) => [...prev, { ...b, id: crypto.randomUUID() }]);
  }

  return (
    <Card
      title="Today's Routine"
      icon={<CalendarClock className="h-4 w-4" />}
      action={
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-1 rounded-lg bg-[var(--accent)]/20 px-2.5 py-1 text-xs text-[var(--accent)] transition hover:bg-[var(--accent)]/30"
        >
          <Plus className="h-3 w-3" /> Block
        </button>
      }
    >
      {active && <NowBanner block={active} cur={cur} />}
      {!active && upcoming && <NextBanner block={upcoming} cur={cur} />}

      <div className="mt-4 space-y-1.5 max-h-[420px] overflow-y-auto pr-1" key={tick}>
        {sorted.map((b) => {
          const isActive = active?.id === b.id;
          const isPast = toMin(b.end) <= cur;
          if (editing === b.id) {
            return (
              <BlockEditor
                key={b.id}
                block={b}
                onSave={(patch) => {
                  update(b.id, patch);
                  setEditing(null);
                }}
                onCancel={() => setEditing(null)}
                onDelete={() => {
                  remove(b.id);
                  setEditing(null);
                }}
              />
            );
          }
          return (
            <BlockRow
              key={b.id}
              block={b}
              isActive={isActive}
              isPast={isPast}
              cur={cur}
              onEdit={() => setEditing(b.id)}
            />
          );
        })}
      </div>

      {adding && (
        <BlockEditor
          block={{
            id: "",
            start: fmt(Math.floor(cur / 30) * 30),
            end: fmt(Math.floor(cur / 30) * 30 + 60),
            title: "",
            emoji: "✨",
            color: COLORS[0],
          }}
          onSave={(patch) => {
            add({
              start: patch.start ?? "08:00",
              end: patch.end ?? "09:00",
              title: patch.title ?? "Untitled",
              emoji: patch.emoji ?? "✨",
              color: patch.color ?? COLORS[0],
            });
            setAdding(false);
          }}
          onCancel={() => setAdding(false)}
        />
      )}
    </Card>
  );
}

function NowBanner({ block, cur }: { block: Block; cur: number }) {
  const total = toMin(block.end) - toMin(block.start);
  const done = cur - toMin(block.start);
  const pct = Math.min(100, Math.max(0, (done / total) * 100));
  const remain = toMin(block.end) - cur;
  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-gradient-to-br p-4", block.color)}>
      <div className="flex items-center gap-3">
        <span className="text-3xl">{block.emoji}</span>
        <div className="flex-1">
          <div className="text-[10px] font-bold uppercase tracking-widest text-white/70">
            Now · {block.start}–{block.end}
          </div>
          <div className="mt-0.5 text-lg font-semibold">{block.title}</div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold tabular-nums">{remain}m</div>
          <div className="text-[10px] uppercase text-white/60">left</div>
        </div>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/20">
        <div
          className="h-full bg-white/80 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function NextBanner({ block, cur }: { block: Block; cur: number }) {
  const wait = toMin(block.start) - cur;
  return (
    <div className="rounded-xl bg-white/5 p-3">
      <div className="flex items-center gap-3">
        <span className="text-2xl opacity-60">{block.emoji}</span>
        <div className="flex-1">
          <div className="text-[10px] uppercase tracking-widest text-[var(--muted)]">
            Up next in {wait}m
          </div>
          <div className="text-sm font-medium">{block.title}</div>
        </div>
        <div className="text-xs text-[var(--muted)]">{block.start}</div>
      </div>
    </div>
  );
}

function BlockRow({
  block,
  isActive,
  isPast,
  cur,
  onEdit,
}: {
  block: Block;
  isActive: boolean;
  isPast: boolean;
  cur: number;
  onEdit: () => void;
}) {
  const total = toMin(block.end) - toMin(block.start);
  const pct = isActive
    ? Math.min(100, Math.max(0, ((cur - toMin(block.start)) / total) * 100))
    : isPast
    ? 100
    : 0;

  return (
    <button
      onClick={onEdit}
      className={cn(
        "group relative flex w-full items-center gap-3 overflow-hidden rounded-lg px-3 py-2.5 text-left transition",
        isActive
          ? "bg-gradient-to-br ring-2 ring-white/30 " + block.color
          : isPast
          ? "bg-white/[0.02] opacity-40"
          : "bg-white/[0.04] hover:bg-white/[0.08]"
      )}
    >
      <div className="w-14 shrink-0 font-mono text-xs tabular-nums text-[var(--muted)]">
        {block.start}
      </div>
      <span className="text-lg">{block.emoji}</span>
      <span
        className={cn(
          "flex-1 truncate text-sm",
          isPast && "line-through",
          isActive && "font-semibold"
        )}
      >
        {block.title}
      </span>
      <span className="text-xs text-[var(--muted)]">{total}m</span>
      <Edit3 className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-60" />
      {isActive && (
        <div
          className="absolute bottom-0 left-0 h-0.5 bg-white/80"
          style={{ width: `${pct}%` }}
        />
      )}
    </button>
  );
}

function BlockEditor({
  block,
  onSave,
  onCancel,
  onDelete,
}: {
  block: Block;
  onSave: (patch: Partial<Block>) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const [title, setTitle] = useState(block.title);
  const [start, setStart] = useState(block.start);
  const [end, setEnd] = useState(block.end);
  const [emoji, setEmoji] = useState(block.emoji);
  const [color, setColor] = useState(block.color);

  return (
    <div className="my-2 space-y-2 rounded-lg bg-white/5 p-3 ring-1 ring-white/10">
      <div className="flex gap-2">
        <input
          value={emoji}
          onChange={(e) => setEmoji(e.target.value)}
          maxLength={2}
          className="w-12 rounded-md bg-white/5 px-2 py-2 text-center"
        />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What are you doing?"
          autoFocus
          className="min-w-0 flex-1 rounded-md bg-white/5 px-3 py-2 text-sm"
        />
      </div>
      <div className="flex items-center gap-2">
        <input
          type="time"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          className="rounded-md bg-white/5 px-2 py-1.5 text-sm"
        />
        <span className="text-[var(--muted)]">→</span>
        <input
          type="time"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          className="rounded-md bg-white/5 px-2 py-1.5 text-sm"
        />
      </div>
      <div className="flex gap-1.5">
        {COLORS.map((c) => (
          <button
            key={c}
            onClick={() => setColor(c)}
            className={cn(
              "h-7 flex-1 rounded-md bg-gradient-to-br transition",
              c,
              color === c && "ring-2 ring-white"
            )}
          />
        ))}
      </div>
      <div className="flex gap-2 pt-1">
        <button
          onClick={() => onSave({ title, start, end, emoji, color })}
          className="flex flex-1 items-center justify-center gap-1 rounded-md bg-[var(--accent)]/30 py-1.5 text-sm transition hover:bg-[var(--accent)]/50"
        >
          <Check className="h-4 w-4" /> Save
        </button>
        <button
          onClick={onCancel}
          className="flex items-center justify-center rounded-md bg-white/5 px-3 transition hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </button>
        {onDelete && (
          <button
            onClick={onDelete}
            className="flex items-center justify-center rounded-md bg-rose-500/20 px-3 text-rose-300 transition hover:bg-rose-500/40"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
