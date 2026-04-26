"use client";

import { useEffect, useState } from "react";
import { Cloud, CloudRain, Snowflake, Sun, Wind, MapPin } from "lucide-react";
import { Card } from "./Card";

type W = { temp: number; code: number; wind: number; city: string } | null;

const ICONS = (code: number) => {
  if (code === 0) return Sun;
  if (code < 3) return Cloud;
  if (code < 70) return CloudRain;
  if (code < 80) return Snowflake;
  return CloudRain;
};

const DESC = (code: number) => {
  if (code === 0) return "Clear";
  if (code < 3) return "Partly cloudy";
  if (code < 50) return "Foggy";
  if (code < 70) return "Rainy";
  if (code < 80) return "Snowy";
  return "Storm";
};

export function Weather() {
  const [data, setData] = useState<W>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setErr("Geolocation unavailable");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        try {
          const r = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto`
          );
          const j = await r.json();
          let city = "";
          try {
            const g = await fetch(
              `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&language=en`
            );
            const gj = await g.json();
            city = gj?.results?.[0]?.name ?? "";
          } catch {}
          setData({
            temp: Math.round(j.current.temperature_2m),
            code: j.current.weather_code,
            wind: Math.round(j.current.wind_speed_10m),
            city,
          });
        } catch {
          setErr("Weather fetch failed");
        }
      },
      () => setErr("Location denied")
    );
  }, []);

  return (
    <Card title="Weather" icon={<Cloud className="h-4 w-4" />}>
      {err && (
        <p className="text-sm text-[var(--muted)]">{err}. Allow location for live weather.</p>
      )}
      {!err && !data && (
        <div className="h-16 animate-pulse rounded bg-white/5" />
      )}
      {data && (() => {
        const Icon = ICONS(data.code);
        return (
          <div className="flex items-center gap-4">
            <Icon className="h-12 w-12 text-[var(--accent-3)]" />
            <div className="flex-1">
              <div className="text-3xl font-light">{data.temp}°C</div>
              <div className="text-xs text-[var(--muted)]">{DESC(data.code)}</div>
            </div>
            <div className="text-right text-xs text-[var(--muted)]">
              {data.city && (
                <div className="flex items-center justify-end gap-1">
                  <MapPin className="h-3 w-3" /> {data.city}
                </div>
              )}
              <div className="mt-1 flex items-center justify-end gap-1">
                <Wind className="h-3 w-3" /> {data.wind} km/h
              </div>
            </div>
          </div>
        );
      })()}
    </Card>
  );
}
