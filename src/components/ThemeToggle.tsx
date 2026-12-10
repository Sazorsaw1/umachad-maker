"use client";

import { useEffect, useState } from "react";
import { resolveTheme, THEME_KEY, type ThemeMode } from "@/lib/theme";

function applyTheme(mode: ThemeMode) {
  document.documentElement.classList.toggle("dark", mode === "dark");
  document.documentElement.style.colorScheme = mode;
}

export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode | null>(null);

  useEffect(() => {
    const sync = () => {
      const stored = window.localStorage.getItem(THEME_KEY);
      const next = resolveTheme(stored, window.matchMedia("(prefers-color-scheme: dark)").matches);
      applyTheme(next);
      setMode(next);
    };
    sync();
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onMedia = () => {
      const stored = window.localStorage.getItem(THEME_KEY);
      if (stored === "light" || stored === "dark") return;
      sync();
    };
    media.addEventListener("change", onMedia);
    return () => media.removeEventListener("change", onMedia);
  }, []);

  const dark = mode === "dark";
  return (
    <button
      type="button"
      aria-label={dark ? "Switch to day mode" : "Switch to night mode"}
      aria-pressed={dark}
      title={dark ? "Day mode" : "Night mode"}
      className="rounded-md p-1.5 text-on-chrome hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      onClick={() => {
        const current = mode ?? (document.documentElement.classList.contains("dark") ? "dark" : "light");
        const next: ThemeMode = current === "dark" ? "light" : "dark";
        window.localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
        setMode(next);
      }}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5z" />
    </svg>
  );
}
