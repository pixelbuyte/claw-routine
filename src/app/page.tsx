"use client";

import { Clock } from "@/components/Clock";
import { Schedule } from "@/components/Schedule";
import { Timeline } from "@/components/Timeline";
import { Habits } from "@/components/Habits";
import { Pomodoro } from "@/components/Pomodoro";
import { Notes } from "@/components/Notes";
import { Quote } from "@/components/Quote";
import { Weather } from "@/components/Weather";
import { Stats } from "@/components/Stats";
import { SettingsButton, useTheme, useName } from "@/components/Settings";

export default function Home() {
  useTheme();
  const [name] = useName();

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-6 flex items-start justify-between gap-4">
        <div className="flex-1">
          <Clock name={name} />
        </div>
        <SettingsButton />
      </header>

      <div className="mb-6">
        <Timeline />
      </div>

      <div className="mb-6">
        <Stats />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Schedule />
          <div className="grid gap-6 sm:grid-cols-2">
            <Notes />
            <Quote />
          </div>
        </div>
        <div className="space-y-6">
          <Pomodoro />
          <Weather />
          <Habits />
        </div>
      </div>

      <footer className="mt-10 text-center text-xs text-[var(--muted)]">
        Claw Routine · personal dashboard · data stays in your browser
      </footer>
    </main>
  );
}
