import { describe, expect, it } from "vitest";
import { resolve } from "node:path";
import { dataset } from "@/lib/dataset";
import { planCareer } from "@/lib/plan";
import { aptitudeOk, fatigueWarnings } from "@/lib/schedule/schedule";
import { validateDataDir } from "@/lib/validate";
import type { Rules } from "@/lib/schema";

const rules = dataset.rules;

describe("schedule", () => {
  it("locks Special Week's URA goals, including the finale, and skips poor aptitudes", () => {
    const plan = planCareer({ characterId: "special-week", scenarioId: "ura-finale" });
    const names = plan.schedule.races.map((race) => race.name);
    for (const required of [
      "Junior Make Debut",
      "Kisaragi Sho",
      "Tokyo Yushun (Japanese Derby)",
      "Kikuka Sho",
      "Tenno Sho (Spring)",
      "Japan Cup",
      "Arima Kinen",
      "URA Finale Qualifier",
      "URA Finale Semifinal",
      "URA Finale Final",
    ]) {
      expect(names).toContain(required);
    }
    const optional = plan.schedule.races.filter((race) => race.kind === "optional");
    const character = dataset.characters.find((c) => c.id === "special-week")!;
    for (const race of optional) {
      const full = dataset.races.find((item) => item.id === race.id)!;
      expect(aptitudeOk(character, full, "A")).toBe(true);
      expect(full.surface).not.toBe("dirt");
      expect(full.distanceClass).not.toBe("sprint");
    }
    expect(plan.targets.stats.stamina).toBeGreaterThanOrEqual(750);
    expect(plan.targets.summary).toMatch(/guideline/i);
  });

  it("lets Daiwa Scarlet take only one classic branch", () => {
    const plan = planCareer({ characterId: "daiwa-scarlet", scenarioId: "ura-finale" });
    const goals = plan.schedule.races.filter((race) => race.kind === "goal").map((race) => race.name);
    const oaks = goals.includes("Japanese Oaks");
    const derby = goals.includes("Tokyo Yushun (Japanese Derby)");
    expect(oaks || derby).toBe(true);
    expect(oaks && derby).toBe(false);
  });

  it("keeps Haru Urara's fan goals and says when the graded calendar cannot reach them", () => {
    const plan = planCareer({ characterId: "haru-urara", scenarioId: "ura-finale" });
    expect(plan.schedule.goals.some((goal) => goal.type === "fans" && goal.fans === 5000)).toBe(true);
    expect(plan.schedule.notes.join(" ")).toMatch(/short/i);
  });

  it("drops fixed goals in Trackblazer and keeps them, plus year-end races, in Grandmasters", () => {
    const track = planCareer({ characterId: "special-week", scenarioId: "trackblazer" });
    expect(track.schedule.races.some((race) => race.name === "Tokyo Yushun (Japanese Derby)" && race.kind === "goal")).toBe(false);
    expect(track.schedule.races.some((race) => race.name === "Twinkle Star Climax")).toBe(true);

    const gm = planCareer({ characterId: "special-week", scenarioId: "grandmasters" });
    expect(gm.schedule.races.some((race) => race.name === "Tokyo Yushun (Japanese Derby)" && race.kind === "goal")).toBe(true);
    expect(gm.schedule.races.map((race) => race.name)).toEqual(expect.arrayContaining(["Growth Race", "WBC", "Super WBC", "Grandmasters"]));
    expect(gm.schedule.races.some((race) => race.name === "URA Finale Qualifier")).toBe(false);
  });

  it("warns on optional streaks and not on goal-race streaks", () => {
    const optional = (turns: number[]) => turns.map((turn) => ({ turn, kind: "optional" as const, name: `R${turn}`, zeroEnergyRisk: false }));
    const three = fatigueWarnings(optional([10, 11, 12]), rules);
    expect(three.some((w) => w.severity === "warn")).toBe(true);
    const four = fatigueWarnings(optional([10, 11, 12, 13]), rules);
    expect(four.some((w) => w.severity === "strong")).toBe(true);
    const broken = fatigueWarnings([
      ...optional([10, 11]),
      { turn: 12, kind: "goal", name: "Goal", zeroEnergyRisk: false },
      ...optional([13, 14]),
    ], rules);
    expect(broken.filter((w) => w.id.startsWith("streak"))).toHaveLength(0);
    const goalsOnly = fatigueWarnings(
      [1, 2, 3, 4].map((turn) => ({ turn, kind: "goal" as const, name: `G${turn}`, zeroEnergyRisk: false })),
      rules,
    );
    expect(goalsOnly).toHaveLength(0);
  });

  it("still respects a dropped optional race", () => {
    const first = planCareer({ characterId: "special-week", scenarioId: "ura-finale" });
    const optional = first.schedule.races.find((race) => race.kind === "optional");
    expect(optional).toBeTruthy();
    const second = planCareer({
      characterId: "special-week",
      scenarioId: "ura-finale",
      disabledRaceIds: [optional!.id],
    });
    expect(second.schedule.races.some((race) => race.id === optional!.id)).toBe(false);
    expect(second.schedule.races.some((race) => race.name === "Arima Kinen" && race.kind === "goal")).toBe(true);
  });
});

describe("dataset", () => {
  it("validates the committed Global files", () => {
    const issues = validateDataDir(resolve(process.cwd(), "data/global"));
    expect(issues).toEqual([]);
  });

  it("keeps warning thresholds in rule config", () => {
    const stored: Rules = rules;
    expect(stored.warnings.streakWarn).toBe(3);
    expect(stored.warnings.streakStrong).toBe(4);
    expect(stored.sources.length).toBeGreaterThan(0);
  });
});
