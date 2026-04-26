"use client";

import { useState } from "react";
import { Plus, Check, X, ListChecks } from "lucide-react";
import { useLocalState } from "@/lib/storage";
import { Card } from "./Card";
import { cn } from "@/lib/utils";

type Todo = { id: string; text: string; done: boolean; priority: "low" | "med" | "high"; createdAt: number };

const priorityColor: Record<Todo["priority"], string> = {
  low: "bg-sky-400/20 text-sky-300",
  med: "bg-amber-400/20 text-amber-300",
  high: "bg-rose-400/20 text-rose-300",
};

export function Todos() {
  const [todos, setTodos] = useLocalState<Todo[]>("todos", []);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<Todo["priority"]>("med");

  function add() {
    const t = text.trim();
    if (!t) return;
    setTodos((prev) => [
      ...prev,
      { id: crypto.randomUUID(), text: t, done: false, priority, createdAt: Date.now() },
    ]);
    setText("");
  }

  function toggle(id: string) {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function remove(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  const remaining = todos.filter((t) => !t.done).length;
  const sorted = [...todos].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const order = { high: 0, med: 1, low: 2 };
    return order[a.priority] - order[b.priority];
  });

  return (
    <Card
      title="Tasks"
      icon={<ListChecks className="h-4 w-4" />}
      action={
        <span className="text-xs text-[var(--muted)]">
          {remaining} open
        </span>
      }
    >
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="What needs doing?"
          className="min-w-0 flex-1 rounded-lg bg-white/5 px-3 py-2 text-sm placeholder:text-[var(--muted)]"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Todo["priority"])}
          className="rounded-lg bg-white/5 px-2 py-2 text-sm"
        >
          <option value="low">Low</option>
          <option value="med">Med</option>
          <option value="high">High</option>
        </select>
        <button
          onClick={add}
          className="rounded-lg bg-[var(--accent)]/80 px-3 py-2 text-sm font-medium text-black transition hover:bg-[var(--accent)]"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <ul className="mt-4 max-h-64 space-y-1.5 overflow-y-auto pr-1">
        {sorted.length === 0 && (
          <li className="py-4 text-center text-sm text-[var(--muted)]">
            Nothing yet. Add a task above.
          </li>
        )}
        {sorted.map((t) => (
          <li
            key={t.id}
            className={cn(
              "group flex items-center gap-2 rounded-lg bg-white/[0.02] px-2 py-1.5 transition hover:bg-white/[0.06]",
              t.done && "opacity-50"
            )}
          >
            <button
              onClick={() => toggle(t.id)}
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
                t.done
                  ? "border-[var(--good)] bg-[var(--good)]/20"
                  : "border-white/20 hover:border-white/50"
              )}
            >
              {t.done && <Check className="h-3 w-3 text-[var(--good)]" />}
            </button>
            <span
              className={cn(
                "flex-1 truncate text-sm",
                t.done && "line-through"
              )}
            >
              {t.text}
            </span>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 text-[10px] uppercase",
                priorityColor[t.priority]
              )}
            >
              {t.priority}
            </span>
            <button
              onClick={() => remove(t.id)}
              className="opacity-0 transition group-hover:opacity-100"
              aria-label="remove"
            >
              <X className="h-4 w-4 text-[var(--muted)] hover:text-[var(--bad)]" />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
