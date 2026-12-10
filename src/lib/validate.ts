import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  charactersFileSchema,
  goalsFileSchema,
  imagesFileSchema,
  metaSchema,
  racesFileSchema,
  rulesSchema,
  scenarioEventsFileSchema,
  scenariosFileSchema,
  skillsFileSchema,
  supportCardsFileSchema,
  turnsFileSchema,
} from "./schema";

export type ValidationIssue = { file: string; message: string };

export function validateDataDir(dir: string): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const read = (name: string) => JSON.parse(readFileSync(join(dir, name), "utf8"));
  const check = (file: string, result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) => {
    if (result.success) return;
    for (const issue of result.error?.issues ?? []) {
      issues.push({ file, message: `${issue.path.join(".")}: ${issue.message}` });
    }
  };

  const meta = metaSchema.safeParse(read("meta.json"));
  const characters = charactersFileSchema.safeParse(read("characters.json"));
  const cards = supportCardsFileSchema.safeParse(read("support-cards.json"));
  const races = racesFileSchema.safeParse(read("races.json"));
  const goals = goalsFileSchema.safeParse(read("goals.json"));
  const skills = skillsFileSchema.safeParse(read("skills.json"));
  const scenarios = scenariosFileSchema.safeParse(read("scenarios.json"));
  const turns = turnsFileSchema.safeParse(read("turns.json"));
  const events = scenarioEventsFileSchema.safeParse(read("scenario-events.json"));
  const images = imagesFileSchema.safeParse(read("images.json"));
  const rules = rulesSchema.safeParse(read("rules.json"));
  check("meta.json", meta);
  check("characters.json", characters);
  check("support-cards.json", cards);
  check("races.json", races);
  check("goals.json", goals);
  check("skills.json", skills);
  check("scenarios.json", scenarios);
  check("turns.json", turns);
  check("scenario-events.json", events);
  check("images.json", images);
  check("rules.json", rules);
  if (issues.length) return issues;
  if (!meta.success || !characters.success || !cards.success || !races.success || !goals.success || !skills.success || !scenarios.success || !images.success || !rules.success) {
    return issues;
  }

  const version = meta.data.version;
  for (const [file, data] of [
    ["characters.json", characters.data],
    ["support-cards.json", cards.data],
    ["races.json", races.data],
    ["goals.json", goals.data],
    ["skills.json", skills.data],
    ["scenarios.json", scenarios.data],
    ["images.json", images.data],
  ] as const) {
    if (data.version !== version) issues.push({ file, message: `version ${data.version} does not match meta ${version}` });
  }
  if (rules.data.version !== version) issues.push({ file: "rules.json", message: `version ${rules.data.version} does not match meta ${version}` });

  const ids = (list: { id: string }[], file: string) => {
    const seen = new Set<string>();
    for (const row of list) {
      if (seen.has(row.id)) issues.push({ file, message: `duplicate id ${row.id}` });
      seen.add(row.id);
    }
    return seen;
  };
  const characterIds = ids(characters.data.characters, "characters.json");
  const cardIds = ids(cards.data.supportCards, "support-cards.json");
  const raceIds = ids(races.data.races, "races.json");
  ids(goals.data.goals, "goals.json");
  const skillIds = ids(skills.data.skills, "skills.json");
  const scenarioIds = ids(scenarios.data.scenarios, "scenarios.json");

  for (const goal of goals.data.goals) {
    if (!characterIds.has(goal.characterId)) issues.push({ file: "goals.json", message: `${goal.id} unknown character ${goal.characterId}` });
    for (const scenarioId of goal.scenarioIds) {
      if (!scenarioIds.has(scenarioId)) issues.push({ file: "goals.json", message: `${goal.id} unknown scenario ${scenarioId}` });
    }
    for (const alt of goal.alternatives ?? []) {
      if (!raceIds.has(alt.raceId)) issues.push({ file: "goals.json", message: `${goal.id} unknown race ${alt.raceId}` });
    }
  }
  for (const card of cards.data.supportCards) {
    if (card.characterId && !characterIds.has(card.characterId)) {
      // Linked trainees are only the starter roster. A card may belong to someone else.
    }
    for (const skillId of card.hintSkillIds) {
      if (!skillIds.has(skillId)) issues.push({ file: "support-cards.json", message: `${card.id} unknown skill ${skillId}` });
    }
    for (const scenarioId of card.scenarioLinkIds) {
      if (!scenarioIds.has(scenarioId)) issues.push({ file: "support-cards.json", message: `${card.id} unknown scenario ${scenarioId}` });
    }
  }
  const bannerIds = new Set(
    races.data.races.map((race) => race.bannerId).filter((id): id is number => typeof id === "number"),
  );
  for (const image of images.data.images) {
    if (image.kind === "race") {
      const bannerId = Number(image.entityId.replace(/^banner-/, ""));
      if (!bannerIds.has(bannerId)) issues.push({ file: "images.json", message: `${image.id} missing race banner` });
    } else {
      const pool = image.kind === "character" ? characterIds : cardIds;
      if (!pool.has(image.entityId)) issues.push({ file: "images.json", message: `${image.id} missing entity` });
    }
    if (!image.icon.endsWith(".webp") || !image.detail.endsWith(".webp")) {
      issues.push({ file: "images.json", message: `${image.id} is not webp` });
    }
  }
  if (meta.data.counts.characters !== characters.data.characters.length) {
    issues.push({ file: "meta.json", message: "character count mismatch" });
  }
  return issues;
}
