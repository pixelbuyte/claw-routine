"use client";

import { Quote as QuoteIcon, RefreshCw } from "lucide-react";
import { Card } from "./Card";
import { useEffect, useState } from "react";

const QUOTES: { text: string; author: string }[] = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Discipline equals freedom.", author: "Jocko Willink" },
  { text: "What gets measured gets managed.", author: "Peter Drucker" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "You do not rise to the level of your goals. You fall to the level of your systems.", author: "James Clear" },
  { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Action is the antidote to despair.", author: "Joan Baez" },
  { text: "Done is better than perfect.", author: "Sheryl Sandberg" },
  { text: "Energy and persistence conquer all things.", author: "Benjamin Franklin" },
  { text: "Make each day your masterpiece.", author: "John Wooden" },
  { text: "If you are not willing to risk the usual, you will have to settle for the ordinary.", author: "Jim Rohn" },
];

function pick() {
  const day = new Date().toDateString();
  let h = 0;
  for (let i = 0; i < day.length; i++) h = (h * 31 + day.charCodeAt(i)) | 0;
  return Math.abs(h) % QUOTES.length;
}

export function Quote() {
  const [i, setI] = useState<number | null>(null);
  useEffect(() => setI(pick()), []);
  if (i === null) return <Card><div className="h-20" /></Card>;
  const q = QUOTES[i];
  return (
    <Card
      title="Daily Spark"
      icon={<QuoteIcon className="h-4 w-4" />}
      action={
        <button
          onClick={() => setI((Math.floor(Math.random() * QUOTES.length)))}
          className="rounded p-1 text-[var(--muted)] hover:bg-white/5 hover:text-white"
          aria-label="shuffle"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      }
    >
      <p className="text-base italic leading-relaxed">&ldquo;{q.text}&rdquo;</p>
      <p className="mt-2 text-right text-xs text-[var(--muted)]">— {q.author}</p>
    </Card>
  );
}
