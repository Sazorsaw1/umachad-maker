import type { SupportCard } from "./schema";

export type EffectFormat = "percent" | "flat" | "level";

export type EffectSpec = {
  key: string;
  label: string;
  format: EffectFormat;
};

/** Effects the deck tooltip and summary always list. Absent keys render as n/a. */
export const EFFECT_CATALOG: EffectSpec[] = [
  { key: "friendshipBonus", label: "Friendship bonus", format: "percent" },
  { key: "motivationBonus", label: "Mood effect", format: "percent" },
  { key: "speedBonus", label: "Speed bonus", format: "flat" },
  { key: "staminaBonus", label: "Stamina bonus", format: "flat" },
  { key: "powerBonus", label: "Power bonus", format: "flat" },
  { key: "gutsBonus", label: "Guts bonus", format: "flat" },
  { key: "witBonus", label: "Wit bonus", format: "flat" },
  { key: "trainingEffectiveness", label: "Training effectiveness", format: "percent" },
  { key: "raceBonus", label: "Race bonus", format: "percent" },
  { key: "fanBonus", label: "Fan bonus", format: "percent" },
  { key: "initialSpeed", label: "Initial Speed", format: "flat" },
  { key: "initialStamina", label: "Initial Stamina", format: "flat" },
  { key: "initialPower", label: "Initial Power", format: "flat" },
  { key: "initialGuts", label: "Initial Guts", format: "flat" },
  { key: "initialWit", label: "Initial Wit", format: "flat" },
  { key: "initialBond", label: "Initial bond", format: "flat" },
  { key: "hintLevels", label: "Hint levels", format: "level" },
  { key: "hintFrequency", label: "Hint frequency", format: "percent" },
  { key: "specialtyPriority", label: "Specialty priority", format: "flat" },
  { key: "failureProtection", label: "Failure protection", format: "percent" },
];

const TYPE_ORDER = ["speed", "stamina", "power", "guts", "wit", "friend", "group"] as const;

const TYPE_LABEL: Record<(typeof TYPE_ORDER)[number], string> = {
  speed: "Speed",
  stamina: "Stamina",
  power: "Power",
  guts: "Guts",
  wit: "Wit",
  friend: "Friend",
  group: "Group",
};

export function formatEffect(value: number | undefined, format: EffectFormat): string {
  if (typeof value !== "number" || Number.isNaN(value)) return "n/a";
  if (format === "percent") return `${trimNumber(value)}%`;
  return trimNumber(value);
}

function trimNumber(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 100) / 100);
}

export type EffectRow = { key: string; label: string; value: string };

export function cardEffectRows(card: SupportCard): EffectRow[] {
  return EFFECT_CATALOG.map((spec) => ({
    key: spec.key,
    label: spec.label,
    value: formatEffect(card.effects[spec.key], spec.format),
  }));
}

export function deckEffectRows(cards: SupportCard[]): EffectRow[] {
  return EFFECT_CATALOG.map((spec) => {
    const present = cards
      .map((card) => card.effects[spec.key])
      .filter((value): value is number => typeof value === "number" && !Number.isNaN(value));
    if (present.length === 0) {
      return { key: spec.key, label: spec.label, value: "n/a" };
    }
    const total = present.reduce((sum, value) => sum + value, 0);
    return { key: spec.key, label: spec.label, value: formatEffect(total, spec.format) };
  });
}

export function deckTypeCounts(cards: SupportCard[]): { type: string; label: string; count: number }[] {
  return TYPE_ORDER.map((type) => ({
    type,
    label: TYPE_LABEL[type],
    count: cards.filter((card) => card.type === type).length,
  })).filter((row) => row.count > 0);
}
