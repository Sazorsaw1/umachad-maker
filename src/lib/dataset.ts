import charactersFile from "../../data/global/characters.json";
import goalsFile from "../../data/global/goals.json";
import imagesFile from "../../data/global/images.json";
import metaFile from "../../data/global/meta.json";
import racesFile from "../../data/global/races.json";
import rulesFile from "../../data/global/rules.json";
import scenarioEventsFile from "../../data/global/scenario-events.json";
import scenariosFile from "../../data/global/scenarios.json";
import skillsFile from "../../data/global/skills.json";
import supportCardsFile from "../../data/global/support-cards.json";
import turnsFile from "../../data/global/turns.json";
import type { Character, Goal, ImageRecord, Race, Rules, Scenario, ScenarioEvent, Skill, SupportCard, Turn } from "./schema";

export type Dataset = {
  version: string;
  updated: string;
  characters: Character[];
  supportCards: SupportCard[];
  races: Race[];
  goals: Goal[];
  skills: Skill[];
  scenarios: Scenario[];
  turns: Turn[];
  events: ScenarioEvent[];
  images: ImageRecord[];
  rules: Rules;
};

export const dataset: Dataset = {
  version: metaFile.version,
  updated: metaFile.updated,
  characters: charactersFile.characters as unknown as Character[],
  supportCards: supportCardsFile.supportCards as unknown as SupportCard[],
  races: racesFile.races as unknown as Race[],
  goals: goalsFile.goals as unknown as Goal[],
  skills: skillsFile.skills as unknown as Skill[],
  scenarios: scenariosFile.scenarios as unknown as Scenario[],
  turns: turnsFile.turns as unknown as Turn[],
  events: scenarioEventsFile.events as unknown as ScenarioEvent[],
  images: imagesFile.images as unknown as ImageRecord[],
  rules: rulesFile as unknown as Rules,
};

export function characterById(data: Dataset, id: string): Character | undefined {
  return data.characters.find((c) => c.id === id);
}

export function scenarioById(data: Dataset, id: string): Scenario | undefined {
  return data.scenarios.find((s) => s.id === id);
}
