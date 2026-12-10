import type { PlannedRace } from "./schedule/schedule";

export type RaceTone = "goal" | "added" | "scenario";

export function raceMark(kind: PlannedRace["kind"]): { badge: string; tone: RaceTone } {
  if (kind === "goal") return { badge: "Goal", tone: "goal" };
  if (kind === "optional") return { badge: "Added", tone: "added" };
  if (kind === "ending") return { badge: "Finale", tone: "scenario" };
  return { badge: "Scenario", tone: "scenario" };
}

/** Shared generated tile for a race that has no banner file. */
export function placeholderFile(race: { kind?: PlannedRace["kind"]; grade?: string; surface?: string }): string {
  if (race.kind === "ending") return "races/placeholders/finale.webp";
  if (race.kind === "scenario" || !race.grade) return "races/placeholders/scenario.webp";
  const grade = race.grade.toLowerCase().replace(/[^a-z0-9]+/g, "") || "race";
  const surface = race.surface === "dirt" ? "dirt" : "turf";
  return `races/placeholders/${grade}-${surface}.webp`;
}
