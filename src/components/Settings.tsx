"use client";

import { useEffect, useState } from "react";
import { Settings as SettingsIcon, X } from "lucide-react";
import { useLocalState } from "@/lib/storage";

export function useTheme() {
  const [theme, setTheme] = useLocalState<"dark" | "light">("theme", "dark");
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);
  return [theme, setTheme] as const;
}

export function useName() {
  return useLocalState<string>("name", "");
}

export function SettingsButton() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useTheme();
  const [name, setName] = useName();

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 transition hover:bg-white/10"
        aria-label="settings"
      >
        <SettingsIcon className="h-4 w-4" />
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur"
          onClick={() => setOpen(false)}
        >
          <div
            className="glass w-full max-w-sm rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Settings</h2>
              <button onClick={() => setOpen(false)} aria-label="close">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-[var(--muted)]">
                  Your name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-lg bg-white/5 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase tracking-wider text-[var(--muted)]">
                  Theme
                </label>
                <div className="flex gap-2">
                  {(["dark", "light"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTheme(t)}
                      className={`flex-1 rounded-lg px-3 py-2 text-sm capitalize transition ${
                        theme === t
                          ? "bg-[var(--accent)]/30"
                          : "bg-white/5 hover:bg-white/10"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="border-t border-white/10 pt-4">
                <button
                  onClick={() => {
                    if (confirm("Erase all dashboard data?")) {
                      localStorage.clear();
                      location.reload();
                    }
                  }}
                  className="w-full rounded-lg bg-rose-500/20 px-3 py-2 text-sm text-rose-300 transition hover:bg-rose-500/30"
                >
                  Reset all data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
