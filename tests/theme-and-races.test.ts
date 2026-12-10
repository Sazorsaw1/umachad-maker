import { describe, expect, it } from "vitest";
import { dataset } from "@/lib/dataset";
import { placeholderFile, raceMark } from "@/lib/race-image";
import { resolveTheme } from "@/lib/theme";

describe("theme", () => {
  it("follows the system until a choice is stored", () => {
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(null, false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("nope", true)).toBe("dark");
  });
});

describe("race marks and thumbnails", () => {
  it("badges required goals separately from added races", () => {
    expect(raceMark("goal")).toEqual({ badge: "Goal", tone: "goal" });
    expect(raceMark("optional")).toEqual({ badge: "Added", tone: "added" });
    expect(raceMark("scenario").badge).toBe("Scenario");
    expect(raceMark("ending").badge).toBe("Finale");
  });

  it("uses a real banner when one was retrieved and a grade placeholder otherwise", () => {
    const banners = new Map(
      dataset.images.filter((image) => image.kind === "race").map((image) => [image.entityId, image]),
    );
    const withBanner = dataset.races.filter((race) => banners.has(race.id));
    const without = dataset.races.filter((race) => !banners.has(race.id));
    expect(withBanner.length).toBe(217);
    expect(without.length).toBe(25);
    expect(without.every((race) => race.grade === "Debut")).toBe(true);
    expect(placeholderFile({ kind: "goal", grade: "Debut", surface: "dirt" })).toBe("races/placeholders/debut-dirt.webp");
    expect(placeholderFile({ kind: "goal", grade: "Debut", surface: "turf" })).toBe("races/placeholders/debut-turf.webp");
    expect(placeholderFile({ kind: "ending" })).toBe("races/placeholders/finale.webp");
    expect(placeholderFile({ kind: "scenario" })).toBe("races/placeholders/scenario.webp");
    for (const image of banners.values()) {
      expect(image.icon.endsWith(".webp")).toBe(true);
      expect(image.icon.startsWith("races/")).toBe(true);
    }
  });
});
