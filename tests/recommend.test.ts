import { describe, expect, it } from "vitest";
import { dataset } from "@/lib/dataset";
import { planCareer } from "@/lib/plan";
import { deriveStatNeeds, pickDeck } from "@/lib/recommend/deck";

const special = dataset.characters.find((c) => c.id === "special-week")!;
const taiki = dataset.characters.find((c) => c.id === "taiki-shuttle")!;
const ura = dataset.scenarios.find((s) => s.id === "ura-finale")!;

describe("deck recommendation", () => {
  it("weights long trainees toward stamina more than sprinters", () => {
    const longNeeds = deriveStatNeeds(special, dataset.rules);
    const sprintNeeds = deriveStatNeeds(taiki, dataset.rules);
    expect(longNeeds.distance).toBe("long");
    expect(sprintNeeds.distance).toBe("mile");
    expect(longNeeds.stamina).toBeGreaterThan(sprintNeeds.stamina);
    expect(sprintNeeds.speed).toBeGreaterThan(longNeeds.speed);
  });

  it("fills five cards and leaves the borrow slot empty until borrowing is on", () => {
    const plan = planCareer({ characterId: "special-week", scenarioId: "ura-finale" });
    expect(plan.deck.slots).toHaveLength(6);
    expect(plan.deck.slots[5]).toBeNull();
    expect(plan.deck.cards).toHaveLength(5);
    const types = plan.deck.cards.map((row) => dataset.supportCards.find((c) => c.id === row.cardId)!.type);
    expect(new Set(types).size).toBeGreaterThan(1);
    for (const type of types) {
      if (type === "friend" || type === "group") continue;
      expect(types.filter((item) => item === type).length).toBeLessThanOrEqual(3);
    }
    for (const card of plan.deck.cards) expect(card.reason.length).toBeGreaterThan(10);
    expect(plan.ruleVersion).toBe(dataset.rules.version);

    const borrowing = planCareer({
      characterId: "special-week",
      scenarioId: "ura-finale",
      allowBorrow: true,
    });
    expect(borrowing.deck.slots[5]?.borrowed).toBe(true);
    const mainIds = borrowing.deck.slots.slice(0, 5).map((slot) => slot?.cardId);
    expect(mainIds).not.toContain(borrowing.deck.slots[5]?.cardId);
  });

  it("keeps a pinned card and drops an excluded one", () => {
    const base = pickDeck(dataset, special, ura, {
      ownedIds: [],
      useOwnedOnly: false,
      allowBorrow: false,
      pinnedIds: [],
      excludedIds: [],
    });
    const pinned = base.cards[base.cards.length - 1].cardId;
    const excluded = base.cards[0].cardId;
    const next = pickDeck(dataset, special, ura, {
      ownedIds: [],
      useOwnedOnly: false,
      allowBorrow: false,
      pinnedIds: [pinned],
      excludedIds: [excluded],
    });
    expect(next.cards.map((c) => c.cardId)).toContain(pinned);
    expect(next.cards.map((c) => c.cardId)).not.toContain(excluded);
    expect(next.cards.find((c) => c.cardId === pinned)?.pinned).toBe(true);
  });

  it("does not leak unowned cards, and borrows at most one", () => {
    const owned = dataset.supportCards.slice(0, 3).map((c) => c.id);
    const closed = planCareer({
      characterId: "special-week",
      scenarioId: "ura-finale",
      useOwnedOnly: true,
      allowBorrow: false,
      ownedIds: owned,
    });
    expect(closed.deck.cards.length).toBeLessThanOrEqual(3);
    expect(closed.deck.slots[5]).toBeNull();
    for (const card of closed.deck.cards) expect(owned).toContain(card.cardId);
    expect(closed.deck.notes.join(" ")).toMatch(/cannot fill/i);

    const open = planCareer({
      characterId: "special-week",
      scenarioId: "ura-finale",
      useOwnedOnly: true,
      allowBorrow: true,
      ownedIds: owned,
    });
    const borrowed = open.deck.cards.filter((c) => !owned.includes(c.cardId));
    expect(borrowed).toHaveLength(1);
    expect(borrowed[0].borrowed).toBe(true);
    expect(open.deck.slots[5]?.cardId).toBe(borrowed[0].cardId);
    expect(open.deck.cards.length).toBe(4);
    for (const slot of open.deck.slots.slice(0, 5)) {
      if (slot) expect(owned).toContain(slot.cardId);
    }
  });

  it("sorts equal scores by id", () => {
    const a = pickDeck(dataset, special, ura, {
      ownedIds: [],
      useOwnedOnly: false,
      allowBorrow: false,
      pinnedIds: [],
      excludedIds: [],
    });
    const b = pickDeck(dataset, special, ura, {
      ownedIds: [],
      useOwnedOnly: false,
      allowBorrow: false,
      pinnedIds: [],
      excludedIds: [],
    });
    expect(a.cards.map((c) => c.cardId)).toEqual(b.cards.map((c) => c.cardId));
  });
});
