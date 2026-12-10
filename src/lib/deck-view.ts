import type { DeckResult } from "./recommend/deck";

export const DECK_SLOTS = 6;
export const BORROW_SLOT = 5;

export type SlotSource = "manual" | "recommended";

export type VisibleCard = {
  cardId: string;
  source: SlotSource;
  borrowed: boolean;
  pinned: boolean;
  reason: string;
  score: number;
};

export type DeckView = {
  slots: Array<VisibleCard | null>;
  notes: string[];
};

export function emptyManual(): Array<string | null> {
  return Array.from({ length: DECK_SLOTS }, () => null);
}

export function normalizeManual(manual: Array<string | null> | undefined): Array<string | null> {
  return Array.from({ length: DECK_SLOTS }, (_, index) => manual?.[index] ?? null);
}

export function visibleDeck(input: {
  recommend: boolean;
  manual: Array<string | null>;
  recommended: DeckResult | null;
  useOwnedOnly: boolean;
  ownedIds: string[];
  excludedIds?: string[];
  pinnedIds?: string[];
}): DeckView {
  const owned = new Set(input.ownedIds);
  const excluded = new Set(input.excludedIds ?? []);
  const pinned = new Set(input.pinnedIds ?? []);
  const manual = normalizeManual(input.manual);
  const slots: Array<VisibleCard | null> = Array.from({ length: DECK_SLOTS }, () => null);
  const used = new Set<string>();
  let hiddenOwned = 0;
  let hiddenExcluded = 0;

  const allowed = (cardId: string, index: number) => {
    if (excluded.has(cardId)) return false;
    if (index === BORROW_SLOT) return true;
    if (input.useOwnedOnly && !owned.has(cardId)) return false;
    return true;
  };

  for (let index = 0; index < DECK_SLOTS; index += 1) {
    const cardId = manual[index];
    if (!cardId) continue;
    if (excluded.has(cardId)) {
      hiddenExcluded += 1;
      continue;
    }
    if (!allowed(cardId, index)) {
      hiddenOwned += 1;
      continue;
    }
    if (used.has(cardId)) continue;
    used.add(cardId);
    const borrow = index === BORROW_SLOT;
    slots[index] = {
      cardId,
      source: "manual",
      borrowed: borrow,
      pinned: pinned.has(cardId),
      reason: borrow ? "Added by you in the borrow slot." : "Added by you.",
      score: 0,
    };
  }

  const notes: string[] = [];
  if (input.recommend && input.recommended) {
    input.recommended.slots.forEach((slot, index) => {
      if (!slot || slots[index] || used.has(slot.cardId) || !allowed(slot.cardId, index)) return;
      used.add(slot.cardId);
      slots[index] = {
        cardId: slot.cardId,
        source: "recommended",
        borrowed: index === BORROW_SLOT || slot.borrowed,
        pinned: slot.pinned || pinned.has(slot.cardId),
        reason: slot.reason,
        score: slot.score,
      };
    });
    notes.push(...input.recommended.notes);
  }

  if (hiddenOwned > 0) {
    notes.push(
      hiddenOwned === 1
        ? "1 card you added is hidden while Owned cards only is on, because it is not in your box. The borrow slot is exempt."
        : `${hiddenOwned} cards you added are hidden while Owned cards only is on, because they are not in your box. The borrow slot is exempt.`,
    );
  }
  if (hiddenExcluded > 0) {
    notes.push("An excluded card was left out of the deck.");
  }
  return { slots, notes };
}

export function cardsForPicker<T extends { id: string }>(
  cards: T[],
  options: {
    slot: number;
    useOwnedOnly: boolean;
    ownedIds: string[];
    takenIds: string[];
    currentId?: string | null;
  },
): T[] {
  const owned = new Set(options.ownedIds);
  const taken = new Set(options.takenIds);
  return cards.filter((card) => {
    if (card.id !== options.currentId && taken.has(card.id)) return false;
    if (options.slot !== BORROW_SLOT && options.useOwnedOnly && !owned.has(card.id)) return false;
    return true;
  });
}
