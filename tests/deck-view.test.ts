import { describe, expect, it } from "vitest";
import { cardsForPicker, emptyManual, visibleDeck } from "@/lib/deck-view";
import type { DeckResult } from "@/lib/recommend/deck";

function recommended(ids: Array<string | null>, notes: string[] = []): DeckResult {
  const slots = ids.map((cardId, index) =>
    cardId
      ? { cardId, score: 10 - index, reason: `reason ${cardId}`, borrowed: index === 5, pinned: false }
      : null,
  );
  return { cards: slots.filter((slot) => slot !== null) as DeckResult["cards"], slots, notes };
}

describe("visible deck", () => {
  it("stays empty until a recommendation or a manual card is added", () => {
    const view = visibleDeck({
      recommend: false,
      manual: emptyManual(),
      recommended: recommended(["a", "b", "c", "d", "e", "f"]),
      useOwnedOnly: false,
      ownedIds: [],
    });
    expect(view.slots.every((slot) => slot === null)).toBe(true);
    expect(view.notes).toEqual([]);
  });

  it("fills from the rules while the recommendation is on, then clears those cards when it is off", () => {
    const deck = recommended(["a", "b", "c", "d", "e", null], ["short bench"]);
    const on = visibleDeck({
      recommend: true,
      manual: emptyManual(),
      recommended: deck,
      useOwnedOnly: false,
      ownedIds: [],
    });
    expect(on.slots.map((slot) => slot?.cardId ?? null)).toEqual(["a", "b", "c", "d", "e", null]);
    expect(on.slots[0]?.source).toBe("recommended");
    expect(on.notes).toEqual(["short bench"]);

    const manual = emptyManual();
    manual[1] = "mine";
    const edited = visibleDeck({
      recommend: true,
      manual,
      recommended: deck,
      useOwnedOnly: false,
      ownedIds: [],
    });
    expect(edited.slots.map((slot) => slot?.cardId ?? null)).toEqual(["a", "mine", "c", "d", "e", null]);
    expect(edited.slots[1]?.source).toBe("manual");

    const off = visibleDeck({
      recommend: false,
      manual,
      recommended: deck,
      useOwnedOnly: false,
      ownedIds: [],
    });
    expect(off.slots.map((slot) => slot?.cardId ?? null)).toEqual([null, "mine", null, null, null, null]);
    expect(off.notes).toEqual([]);
  });

  it("limits owned-only to the first five slots and keeps a manual borrow", () => {
    const manual = emptyManual();
    manual[0] = "owned-card";
    manual[1] = "missing-card";
    manual[5] = "borrowed-card";
    const view = visibleDeck({
      recommend: true,
      manual,
      recommended: recommended(["owned-card", "other-owned", "third", "fourth", "fifth", "auto-borrow"], ["The owned box has 3 usable cards, so the deck cannot fill all 6 slots."]),
      useOwnedOnly: true,
      ownedIds: ["owned-card", "other-owned", "third"],
    });
    expect(view.slots[0]?.cardId).toBe("owned-card");
    expect(view.slots[1]?.cardId).toBe("other-owned");
    expect(view.slots[1]?.source).toBe("recommended");
    expect(view.slots[5]?.cardId).toBe("borrowed-card");
    expect(view.slots[5]?.borrowed).toBe(true);
    expect(view.notes.join(" ")).toMatch(/hidden/i);
    expect(view.notes.join(" ")).toMatch(/cannot fill/i);
  });

  it("does not offer an unowned card in a normal slot, and does in the borrow slot", () => {
    const cards = [{ id: "owned" }, { id: "other" }, { id: "taken" }];
    const main = cardsForPicker(cards, {
      slot: 0,
      useOwnedOnly: true,
      ownedIds: ["owned"],
      takenIds: ["taken"],
    });
    expect(main.map((card) => card.id)).toEqual(["owned"]);
    const borrow = cardsForPicker(cards, {
      slot: 5,
      useOwnedOnly: true,
      ownedIds: ["owned"],
      takenIds: ["taken"],
      currentId: "taken",
    });
    expect(borrow.map((card) => card.id)).toEqual(["owned", "other", "taken"]);
  });
});
