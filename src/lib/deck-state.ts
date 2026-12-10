"use client";

import { useEffect, useState } from "react";
import { emptyManual, normalizeManual } from "./deck-view";

export type SavedDeck = {
  recommend: boolean;
  manual: Array<string | null>;
};

const KEY = "umachad.decks";

export const emptyDeck = (): SavedDeck => ({ recommend: false, manual: emptyManual() });

function readAll(): Record<string, SavedDeck> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partial<SavedDeck>>;
    const next: Record<string, SavedDeck> = {};
    for (const [id, value] of Object.entries(parsed)) {
      next[id] = {
        recommend: Boolean(value?.recommend),
        manual: normalizeManual(value?.manual),
      };
    }
    return next;
  } catch {
    return {};
  }
}

export function readDeck(id: string): SavedDeck {
  return readAll()[id] ?? emptyDeck();
}

export function writeDeck(id: string, deck: SavedDeck) {
  const all = readAll();
  all[id] = { recommend: deck.recommend, manual: normalizeManual(deck.manual) };
  window.localStorage.setItem(KEY, JSON.stringify(all));
}

export function useDeckState(id: string | null): [SavedDeck, (patch: Partial<SavedDeck> | ((deck: SavedDeck) => SavedDeck)) => void] {
  const [deck, setDeck] = useState<SavedDeck>(emptyDeck);
  useEffect(() => {
    setDeck(id ? readDeck(id) : emptyDeck());
  }, [id]);

  const update = (patch: Partial<SavedDeck> | ((deck: SavedDeck) => SavedDeck)) => {
    if (!id) return;
    const current = readDeck(id);
    const next = typeof patch === "function" ? patch(current) : { ...current, ...patch, manual: patch.manual ?? current.manual };
    const saved = { recommend: next.recommend, manual: normalizeManual(next.manual) };
    writeDeck(id, saved);
    setDeck(saved);
  };
  return [deck, update];
}
