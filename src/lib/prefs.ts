"use client";

import { useEffect, useState } from "react";
import type { Grade } from "./schema";

export type Prefs = {
  ownedIds: string[];
  useOwnedOnly: boolean;
  allowBorrow: boolean;
  pinnedIds: string[];
  excludedIds: string[];
  disabledRaceIds: string[];
  aptitudeThreshold: Grade;
  branchChoices: Record<string, string>;
};

const KEY = "umachad.prefs";

export const defaultPrefs: Prefs = {
  ownedIds: [],
  useOwnedOnly: false,
  allowBorrow: false,
  pinnedIds: [],
  excludedIds: [],
  disabledRaceIds: [],
  aptitudeThreshold: "A",
  branchChoices: {},
};

export function readPrefs(): Prefs {
  if (typeof window === "undefined") return defaultPrefs;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultPrefs;
    return { ...defaultPrefs, ...JSON.parse(raw) };
  } catch {
    return defaultPrefs;
  }
}

export function writePrefs(prefs: Prefs) {
  window.localStorage.setItem(KEY, JSON.stringify(prefs));
  window.dispatchEvent(new Event("umachad-prefs"));
}

export function usePrefs(): [Prefs, (patch: Partial<Prefs>) => void, boolean] {
  const [prefs, setPrefs] = useState<Prefs>(defaultPrefs);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setPrefs(readPrefs());
    setReady(true);
    const sync = () => setPrefs(readPrefs());
    window.addEventListener("umachad-prefs", sync);
    return () => window.removeEventListener("umachad-prefs", sync);
  }, []);
  const update = (patch: Partial<Prefs>) => {
    const next = { ...readPrefs(), ...patch };
    writePrefs(next);
    setPrefs(next);
  };
  return [prefs, update, ready];
}

export function toggleId(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}
