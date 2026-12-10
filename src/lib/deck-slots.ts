export type SlotSource = "recommended" | "manual";

export type DeckSlot = { cardId: string; source: SlotSource } | null;

export const DECK_SLOT_COUNT = 6;

export function emptyDeck(): DeckSlot[] {
  return Array.from({ length: DECK_SLOT_COUNT }, () => null);
}

/** Fill non-manual slots from a recommendation. Manual picks stay, and a card is never used twice. */
export function applyRecommendation(slots: DeckSlot[], recommendedIds: Array<string | null>): DeckSlot[] {
  const next: DeckSlot[] = slots.map((slot) => (slot ? { ...slot } : null));
  while (next.length < DECK_SLOT_COUNT) next.push(null);
  next.length = DECK_SLOT_COUNT;
  const used = new Set(next.filter((slot) => slot?.source === "manual").map((slot) => slot!.cardId));
  for (let index = 0; index < DECK_SLOT_COUNT; index += 1) {
    if (next[index]?.source === "manual") continue;
    const cardId = recommendedIds[index] ?? null;
    if (cardId && !used.has(cardId)) {
      next[index] = { cardId, source: "recommended" };
      used.add(cardId);
    } else {
      next[index] = null;
    }
  }
  return next;
}

export function clearRecommendation(slots: DeckSlot[]): DeckSlot[] {
  return slots.map((slot) => (slot?.source === "recommended" ? null : slot));
}

/**
 * When the owned-only filter is on, slots 1–5 may only hold owned cards.
 * The last slot is the borrow slot and is left alone.
 */
export function reconcileOwned(
  slots: DeckSlot[],
  ownedIds: string[],
  ownedOnly: boolean,
): { slots: DeckSlot[]; removed: string[] } {
  if (!ownedOnly) return { slots, removed: [] };
  const owned = new Set(ownedIds);
  const removed: string[] = [];
  const next = slots.map((slot, index) => {
    if (!slot) return null;
    if (index === slots.length - 1) return slot;
    if (owned.has(slot.cardId)) return slot;
    removed.push(slot.cardId);
    return null;
  });
  return { slots: next, removed };
}
