"use client";

import { StickyNote, Save } from "lucide-react";
import { Card } from "./Card";
import { useLocalState } from "@/lib/storage";
import { useEffect, useState } from "react";

export function Notes() {
  const [text, setText] = useLocalState<string>("notes", "");
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    if (text === "") return;
    setSavedAt(Date.now());
  }, [text]);

  return (
    <Card
      title="Quick Notes"
      icon={<StickyNote className="h-4 w-4" />}
      action={
        savedAt && (
          <span className="flex items-center gap-1 text-xs text-[var(--muted)]">
            <Save className="h-3 w-3" /> auto-saved
          </span>
        )
      }
    >
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Brain dump… ideas, links, anything."
        className="h-40 w-full resize-none rounded-lg bg-white/5 p-3 text-sm leading-relaxed placeholder:text-[var(--muted)]"
      />
    </Card>
  );
}
