"use client";

import { useEffect, useState } from "react";
import { Sunrise, Sun, Moon, Sunset } from "lucide-react";

function greet(h: number) {
  if (h < 5) return { text: "Burning the midnight oil", Icon: Moon };
  if (h < 12) return { text: "Good morning", Icon: Sunrise };
  if (h < 17) return { text: "Good afternoon", Icon: Sun };
  if (h < 21) return { text: "Good evening", Icon: Sunset };
  return { text: "Good night", Icon: Moon };
}

export function Clock({ name }: { name: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) return <div className="h-32" />;

  const h = now.getHours();
  const { text, Icon } = greet(h);
  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const date = now.toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="relative">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[var(--muted)]">
            <Icon className="h-4 w-4" />
            <span className="text-sm">{date}</span>
          </div>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            {text},{" "}
            <span className="gradient-text">{name || "friend"}</span>
          </h1>
        </div>
        <div className="text-right">
          <div className="font-mono text-4xl font-light tabular-nums sm:text-5xl">
            {time}
          </div>
          <div className="text-xs uppercase tracking-widest text-[var(--muted)]">
            {Intl.DateTimeFormat().resolvedOptions().timeZone}
          </div>
        </div>
      </div>
    </div>
  );
}
