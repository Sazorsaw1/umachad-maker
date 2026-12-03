import { distanceClassOf } from "../grades";
import type { DistanceClass, Rules, Scenario, StatBlock, Style } from "../schema";

const KEYS = ["speed", "stamina", "power", "guts", "wit"] as const;

export type StatTargets = {
  stats: StatBlock;
  distance: DistanceClass;
  meters: number;
  style: Style;
  capped: string[];
  summary: string;
};

export function statTargets(meters: number, style: Style, scenario: Scenario, rules: Rules): StatTargets {
  const distance = distanceClassOf(meters || 1600);
  const base = { ...rules.statBaselines[distance] };
  const adjust = rules.styleAdjust[style];
  for (const key of KEYS) base[key] += adjust[key];
  const staminaRow = [...rules.staminaByMeters].reverse().find((row) => meters >= row.minMeters);
  if (staminaRow) base.stamina = Math.max(base.stamina, staminaRow.stamina);
  const capped: string[] = [];
  for (const key of KEYS) {
    base[key] = Math.max(0, Math.round(base[key]));
    if (base[key] > scenario.statCaps[key]) {
      base[key] = scenario.statCaps[key];
      capped.push(key);
    }
  }
  const summary = `Guidelines for a ${meters || "typical"}m ${distance} race as a ${style}, using rule config ${rules.version} (${rules.updated}). Not a promise the run will win.`;
  return { stats: base, distance, meters, style, capped, summary };
}
