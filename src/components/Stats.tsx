"use client";

import { Card } from "./Card";
import { useLocalState } from "@/lib/storage";
import { Activity, CheckCircle2, Flame, Trophy } from "lucide-react";
import { dateKey } from "@/lib/utils";

type Todo = { done: boolean };
type Habit = { log: string[] };

export function Stats() {
  const [todos] = useLocalState<Todo[]>("todos", []);
  const [habits] = useLocalState<Habit[]>("habits", []);
  const [pomos] = useLocalState<number>("pomos", 0);

  const today = dateKey();
  const completedTodos = todos.filter((t) => t.done).length;
  const habitsToday = habits.filter((h) => h.log.includes(today)).length;
  const totalHabits = habits.length;

  const items = [
    { label: "Tasks done", value: completedTodos, Icon: CheckCircle2, color: "text-emerald-300" },
    { label: "Habits today", value: `${habitsToday}/${totalHabits}`, Icon: Flame, color: "text-orange-300" },
    { label: "Focus sessions", value: pomos, Icon: Trophy, color: "text-violet-300" },
    { label: "Active streak", value: maxStreak(habits), Icon: Activity, color: "text-pink-300" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map(({ label, value, Icon, color }) => (
        <Card key={label} className="!p-4">
          <div className="flex items-center justify-between">
            <Icon className={`h-5 w-5 ${color}`} />
            <span className="text-2xl font-bold">{value}</span>
          </div>
          <div className="mt-1 text-xs text-[var(--muted)]">{label}</div>
        </Card>
      ))}
    </div>
  );
}

function maxStreak(habits: Habit[]): number {
  let max = 0;
  for (const h of habits) {
    const set = new Set(h.log);
    let n = 0;
    const d = new Date();
    while (set.has(dateKey(d))) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    if (n > max) max = n;
  }
  return max;
}
