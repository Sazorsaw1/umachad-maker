import type { Dataset } from "../dataset";
import { longestStrongDistance } from "../grades";
import type { Character, DistanceClass, Rules, Scenario, Skill, StatBlock, Style, SupportCard } from "../schema";

export type StatNeeds = StatBlock & { distance: DistanceClass; style: Style };

const STAT_KEYS = ["speed", "stamina", "power", "guts", "wit"] as const;

export function deriveStatNeeds(character: Character, rules: Rules): StatNeeds {
  const distance = longestStrongDistance({
    sprint: character.aptitudes.sprint,
    mile: character.aptitudes.mile,
    medium: character.aptitudes.medium,
    long: character.aptitudes.long,
  });
  const style = character.defaultStyle;
  const base = { ...rules.needWeights[distance] };
  const adjust = rules.styleNeedAdjust[style];
  for (const key of STAT_KEYS) {
    base[key] = Math.max(0.02, base[key] + (adjust[key] ?? 0));
  }
  const sum = STAT_KEYS.reduce((total, key) => total + base[key], 0);
  for (const key of STAT_KEYS) base[key] = base[key] / sum;
  return { ...base, distance, style };
}

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export function relevantHints(card: SupportCard, skills: Map<string, Skill>, needs: StatNeeds): Skill[] {
  const hints = card.hintSkillIds.map((id) => skills.get(id)).filter((s): s is Skill => Boolean(s));
  return hints.filter((skill) => {
    const distanceOk = skill.distances.length === 0 || skill.distances.includes(needs.distance);
    const styleOk = skill.styles.length === 0 || skill.styles.includes(needs.style);
    const recoveryOk = skill.isRecovery && needs.stamina >= 0.24;
    return (distanceOk && styleOk) || recoveryOk;
  });
}

export function scoreCard(
  card: SupportCard,
  needs: StatNeeds,
  scenario: Scenario,
  skills: Map<string, Skill>,
  rules: Rules,
): { score: number; reason: string } {
  const weights = rules.cardWeights;
  const typeMatch =
    card.type === "friend" || card.type === "group"
      ? clamp01(needs.wit * 0.85 + 0.2)
      : needs[card.type];
  const specialty = clamp01((card.effects.specialtyPriority ?? 0) / 80);
  const statBonus =
    (card.effects.speedBonus ?? 0) * needs.speed +
    (card.effects.staminaBonus ?? 0) * needs.stamina +
    (card.effects.powerBonus ?? 0) * needs.power +
    (card.effects.gutsBonus ?? 0) * needs.guts +
    (card.effects.witBonus ?? 0) * needs.wit;
  const effects = clamp01(
    (card.effects.friendshipBonus ?? 0) / 45 * 0.45 +
      (card.effects.trainingEffectiveness ?? 0) / 15 * 0.3 +
      (card.effects.motivationBonus ?? 0) / 50 * 0.1 +
      (card.effects.initialBond ?? 0) / 40 * 0.1 +
      statBonus / 3 * 0.05,
  );
  const hints = relevantHints(card, skills, needs);
  const hintScore = card.hintSkillIds.length === 0 ? 0 : clamp01(hints.length / Math.min(4, card.hintSkillIds.length));
  const linked = card.scenarioLinkIds.includes(scenario.id);
  const raceBonus = clamp01((card.effects.raceBonus ?? 0) / 10);
  const score =
    weights.type * typeMatch +
    weights.specialty * specialty +
    weights.effects * effects +
    weights.hints * hintScore +
    weights.link * (linked ? 1 : 0) +
    weights.raceBonus * raceBonus;

  const bits: string[] = [];
  const typeLabel: Record<SupportCard["type"], string> = {
    speed: "Speed",
    stamina: "Stamina",
    power: "Power",
    guts: "Guts",
    wit: "Wit",
    friend: "Friend",
    group: "Group",
  };
  bits.push(`${typeLabel[card.type]} support for a ${needs.distance} ${needs.style} plan`);
  if (linked) bits.push(`scenario link for ${scenario.nameEn}`);
  if (card.effects.friendshipBonus) bits.push(`${card.effects.friendshipBonus}% friendship at max level`);
  if (card.effects.specialtyPriority) bits.push(`specialty priority ${card.effects.specialtyPriority}`);
  if (hints[0]) bits.push(`hint: ${hints[0].nameEn}`);
  return { score: Math.round(score * 10) / 10, reason: bits.join(". ") + "." };
}

export type DeckCard = {
  cardId: string;
  score: number;
  reason: string;
  borrowed: boolean;
  pinned: boolean;
};

export type DeckResult = {
  /** Filled slots only, main cards first and the borrow card last when there is one. */
  cards: DeckCard[];
  /** Always six positions. Index 5 is the borrow slot and stays empty until borrowing is on. */
  slots: Array<DeckCard | null>;
  notes: string[];
};

export type DeckOptions = {
  ownedIds: string[];
  useOwnedOnly: boolean;
  allowBorrow: boolean;
  pinnedIds: string[];
  excludedIds: string[];
};

export function pickDeck(
  data: Dataset,
  character: Character,
  scenario: Scenario,
  options: DeckOptions,
): DeckResult {
  const rules = data.rules;
  const needs = deriveStatNeeds(character, rules);
  const skills = new Map(data.skills.map((s) => [s.id, s]));
  const notes: string[] = [];
  const excluded = new Set(options.excludedIds);
  const owned = new Set(options.ownedIds);
  const scored = data.supportCards
    .map((card) => ({ card, ...scoreCard(card, needs, scenario, skills, rules) }))
    .sort((a, b) => b.score - a.score || a.card.id.localeCompare(b.card.id));

  let pool = scored.filter((row) => !excluded.has(row.card.id));

  // The sixth slot is reserved for a borrow. The first five come from the usable pool.
  const mainSlots = Math.max(1, rules.deckSize - 1);
  if (options.useOwnedOnly) {
    pool = pool.filter((row) => owned.has(row.card.id));
  }

  const pinned = new Set(options.pinnedIds.filter((id) => pool.some((row) => row.card.id === id)));
  for (const id of options.pinnedIds) {
    if (!pinned.has(id) && options.useOwnedOnly) {
      const card = data.supportCards.find((c) => c.id === id);
      if (card) notes.push(`Pinned card ${card.nameEn} is outside the owned box, so it was left out.`);
    }
  }

  const chosen: typeof pool = [];
  const typeCount = new Map<string, number>();
  let friendCount = 0;

  const tryAdd = (row: (typeof pool)[number], relax: boolean) => {
    if (chosen.some((c) => c.card.id === row.card.id)) return;
    if (chosen.length >= mainSlots) return;
    const isFriend = row.card.type === "friend" || row.card.type === "group";
    const count = typeCount.get(row.card.type) ?? 0;
    if (!relax && !isFriend && count >= rules.maxPerType) return;
    if (!relax && isFriend && friendCount >= rules.maxFriendOrGroup && !pinned.has(row.card.id)) return;
    chosen.push(row);
    typeCount.set(row.card.type, count + 1);
    if (isFriend) friendCount += 1;
  };

  for (const row of pool) {
    if (pinned.has(row.card.id)) tryAdd(row, true);
  }

  const best = pool[0];
  const link = pool.find((row) => row.card.scenarioLinkIds.includes(scenario.id));
  if (link && best && link.score >= best.score * rules.scenarioLinkMinRatio) {
    tryAdd(link, false);
  }

  for (const row of pool) {
    if (chosen.length >= mainSlots) break;
    tryAdd(row, false);
  }
  for (const row of pool) {
    if (chosen.length >= mainSlots) break;
    tryAdd(row, true);
  }

  const taken = new Set(chosen.map((row) => row.card.id));
  let borrowRow: (typeof pool)[number] | null = null;
  if (options.allowBorrow) {
    borrowRow =
      scored.find((row) => {
        if (excluded.has(row.card.id) || taken.has(row.card.id)) return false;
        if (options.useOwnedOnly && owned.has(row.card.id)) return false;
        return true;
      }) ?? null;
    if (!borrowRow) notes.push("No card is left to borrow.");
  }

  if (options.useOwnedOnly && pool.length < mainSlots) {
    notes.push(
      `The owned box has ${pool.length} usable card${pool.length === 1 ? "" : "s"}, so the deck cannot fill all ${rules.deckSize} slots.`,
    );
  } else if (!options.useOwnedOnly && chosen.length < mainSlots) {
    notes.push(`Only ${chosen.length} cards fit the current filters.`);
  }

  const mainCards: DeckCard[] = chosen
    .map((row) => ({
      cardId: row.card.id,
      score: row.score,
      reason: row.reason,
      borrowed: false,
      pinned: pinned.has(row.card.id),
    }))
    .sort((a, b) => b.score - a.score || a.cardId.localeCompare(b.cardId));

  const slots: Array<DeckCard | null> = Array.from({ length: rules.deckSize }, () => null);
  mainCards.forEach((card, index) => {
    if (index < mainSlots) slots[index] = card;
  });
  const borrowCard: DeckCard | null = borrowRow
    ? {
        cardId: borrowRow.card.id,
        score: borrowRow.score,
        reason: borrowRow.reason,
        borrowed: true,
        pinned: pinned.has(borrowRow.card.id),
      }
    : null;
  slots[rules.deckSize - 1] = borrowCard;

  return { cards: slots.filter((slot): slot is DeckCard => slot !== null), slots, notes };
}
