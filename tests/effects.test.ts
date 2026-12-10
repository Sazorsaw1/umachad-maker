import { describe, expect, it } from "vitest";
import { dataset } from "@/lib/dataset";
import { cardEffectRows, deckEffectRows, deckTypeCounts, formatEffect } from "@/lib/effects";

describe("support card effects", () => {
  it("formats a missing value as n/a and keeps a real zero", () => {
    expect(formatEffect(undefined, "percent")).toBe("n/a");
    expect(formatEffect(0, "percent")).toBe("0%");
    expect(formatEffect(15, "flat")).toBe("15");
  });

  it("lists every catalog row for a card, using max-level data", () => {
    const card = dataset.supportCards.find((item) => item.id === "daiwa-scarlet-nothing-hard-work-can-t-solve");
    expect(card).toBeTruthy();
    const rows = cardEffectRows(card!);
    expect(rows.find((row) => row.key === "friendshipBonus")?.value).toBe("30%");
    expect(rows.find((row) => row.key === "motivationBonus")?.value).toBe("55%");
    expect(rows.find((row) => row.key === "initialSpeed")?.value).toBe("n/a");
    expect(rows.every((row) => row.value.length > 0)).toBe(true);
  });

  it("sums filled deck slots and skips effects nobody has", () => {
    const cards = dataset.supportCards.slice(0, 2);
    const rows = deckEffectRows(cards);
    const friendship = rows.find((row) => row.key === "friendshipBonus");
    const values = cards.map((card) => card.effects.friendshipBonus).filter((value): value is number => typeof value === "number");
    if (values.length === 0) {
      expect(friendship?.value).toBe("n/a");
    } else {
      expect(friendship?.value).toBe(`${values.reduce((sum, value) => sum + value, 0)}%`);
    }
    expect(deckTypeCounts(cards).reduce((sum, row) => sum + row.count, 0)).toBe(cards.length);
  });
});

describe("roster outfits and scenario order", () => {
  it("orders the Global scenarios and gives each one an image", () => {
    expect(dataset.scenarios.map((scenario) => scenario.id)).toEqual([
      "ura-finale",
      "unity-cup",
      "trackblazer",
      "grand-concert",
      "grandmasters",
    ]);
    for (const scenario of dataset.scenarios) {
      const image = dataset.images.find((item) => item.kind === "scenario" && item.entityId === scenario.id);
      expect(image?.icon.endsWith(".webp")).toBe(true);
    }
  });

  it("adds Global outfit variants as their own trainees", () => {
    const kita = dataset.characters.find((character) => character.id === "kitasan-black-cranes-ambition");
    expect(kita?.nameEn).toBe("Kitasan Black (Crane's Ambition)");
    expect(kita?.titleEn).toBe("Crane's Ambition");
    expect(kita?.globalRelease).toBe("2026-10-20");
    const kitaGoals = dataset.goals.filter((goal) => goal.characterId === "kitasan-black-cranes-ambition");
    const baseGoals = dataset.goals.filter((goal) => goal.characterId === "kitasan-black");
    expect(kitaGoals.length).toBe(baseGoals.length);
    expect(kitaGoals.map((goal) => goal.requirement)).toEqual(baseGoals.map((goal) => goal.requirement));

    const vodka = dataset.characters.find((character) => character.id === "vodka")!;
    const vodkaAlt = dataset.characters.find((character) => character.id === "vodka-fiery-aqua-vitae")!;
    expect(vodkaAlt.aptitudes.long).not.toBe(vodka.aptitudes.long);
    const scarlet = dataset.characters.find((character) => character.id === "daiwa-scarlet")!;
    const scarletAlt = dataset.characters.find((character) => character.id === "daiwa-scarlet-nuit-etoilee-de-scarlet")!;
    expect(scarletAlt.aptitudes.mile).not.toBe(scarlet.aptitudes.mile);
    const urara = dataset.characters.find((character) => character.id === "haru-urara")!;
    const uraraAlt = dataset.characters.find((character) => character.id === "haru-urara-new-year-new-urara")!;
    expect(uraraAlt.aptitudes.mile).not.toBe(urara.aptitudes.mile);

    const jpOnly = dataset.characters.find((character) => character.titleEn === "Lunatic Lab" || character.titleEn === "Emerald Tidings");
    expect(jpOnly).toBeUndefined();
  });
});
