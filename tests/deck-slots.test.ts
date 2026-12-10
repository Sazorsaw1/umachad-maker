import { describe, expect, it } from "vitest";
import { applyRecommendation, clearRecommendation, emptyDeck, reconcileOwned, type DeckSlot } from "@/lib/deck-slots";

describe("deck slots", () => {
  it("fills empty slots from a recommendation and keeps a manual pick", () => {
    const slots: DeckSlot[] = emptyDeck();
    slots[1] = { cardId: "manual-card", source: "manual" };
    const next = applyRecommendation(slots, ["a", "b", "c", "d", "e", "borrow"]);
    expect(next.map((slot) => slot?.cardId)).toEqual(["a", "manual-card", "c", "d", "e", "borrow"]);
    expect(next[1]?.source).toBe("manual");
    expect(next[0]?.source).toBe("recommended");
    expect(next.filter((slot) => slot?.cardId === "b")).toHaveLength(0);
  });

  it("does not place the same card twice", () => {
    const slots: DeckSlot[] = emptyDeck();
    slots[0] = { cardId: "a", source: "manual" };
    const next = applyRecommendation(slots, ["a", "b", null, null, null, null]);
    expect(next[0]?.cardId).toBe("a");
    expect(next[1]?.cardId).toBe("b");
    expect(next.slice(2).every((slot) => slot === null)).toBe(true);
  });

  it("clears recommended cards and leaves manual ones", () => {
    const slots: DeckSlot[] = [
      { cardId: "a", source: "recommended" },
      { cardId: "kept", source: "manual" },
      null,
      null,
      null,
      { cardId: "borrow", source: "recommended" },
    ];
    expect(clearRecommendation(slots).map((slot) => slot?.cardId ?? null)).toEqual([
      null,
      "kept",
      null,
      null,
      null,
      null,
    ]);
  });

  it("drops unowned cards from the first five slots and keeps the borrow slot", () => {
    const slots: DeckSlot[] = [
      { cardId: "owned", source: "manual" },
      { cardId: "other", source: "recommended" },
      null,
      null,
      null,
      { cardId: "borrowed", source: "recommended" },
    ];
    const result = reconcileOwned(slots, ["owned"], true);
    expect(result.removed).toEqual(["other"]);
    expect(result.slots[0]?.cardId).toBe("owned");
    expect(result.slots[1]).toBeNull();
    expect(result.slots[5]?.cardId).toBe("borrowed");
  });

  it("leaves a short owned box with empty slots", () => {
    const next = applyRecommendation(emptyDeck(), ["only-one", null, null, null, null, null]);
    expect(next.filter(Boolean)).toHaveLength(1);
    expect(next.slice(1).every((slot) => slot === null)).toBe(true);
  });
});
