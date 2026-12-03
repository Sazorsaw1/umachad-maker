import { dataset as defaultDataset, type Dataset } from "./dataset";
import { pickDeck, type DeckOptions, type DeckResult } from "./recommend/deck";
import { buildSchedule, longestPlannedMeters, type ScheduleOptions, type ScheduleResult } from "./schedule/schedule";
import { statTargets, type StatTargets } from "./targets/targets";
import type { Grade } from "./schema";

export type PlanRequest = {
  characterId: string;
  scenarioId: string;
  ownedIds?: string[];
  useOwnedOnly?: boolean;
  allowBorrow?: boolean;
  pinnedIds?: string[];
  excludedIds?: string[];
  disabledRaceIds?: string[];
  aptitudeThreshold?: Grade;
  branchChoices?: Record<string, string>;
};

export type CareerPlan = {
  characterId: string;
  scenarioId: string;
  deck: DeckResult;
  schedule: ScheduleResult;
  targets: StatTargets;
  ruleVersion: string;
  datasetVersion: string;
  datasetUpdated: string;
  error?: string;
};

export function planCareer(request: PlanRequest, data: Dataset = defaultDataset): CareerPlan {
  const character = data.characters.find((c) => c.id === request.characterId);
  const scenario = data.scenarios.find((s) => s.id === request.scenarioId);
  const emptyDeck: DeckResult = { cards: [], slots: Array.from({ length: 6 }, () => null), notes: [] };
  const emptySchedule: ScheduleResult = { races: [], rows: [], warnings: [], notes: [], goals: [] };
  if (!character || !scenario) {
    return {
      characterId: request.characterId,
      scenarioId: request.scenarioId,
      deck: emptyDeck,
      schedule: emptySchedule,
      targets: statTargets(1600, "pace", data.scenarios[0], data.rules),
      ruleVersion: data.rules.version,
      datasetVersion: data.version,
      datasetUpdated: data.updated,
      error: "Unknown trainee or scenario.",
    };
  }
  const deckOptions: DeckOptions = {
    ownedIds: request.ownedIds ?? [],
    useOwnedOnly: request.useOwnedOnly ?? false,
    allowBorrow: request.allowBorrow ?? false,
    pinnedIds: request.pinnedIds ?? [],
    excludedIds: request.excludedIds ?? [],
  };
  const scheduleOptions: ScheduleOptions = {
    aptitudeThreshold: request.aptitudeThreshold ?? data.rules.defaultAptitudeThreshold,
    disabledRaceIds: request.disabledRaceIds ?? [],
    branchChoices: request.branchChoices ?? {},
  };
  const deck = pickDeck(data, character, scenario, deckOptions);
  const schedule = buildSchedule(data, character, scenario, scheduleOptions);
  const meters = longestPlannedMeters(schedule.races);
  const targets = statTargets(meters, character.defaultStyle, scenario, data.rules);
  return {
    characterId: character.id,
    scenarioId: scenario.id,
    deck,
    schedule,
    targets,
    ruleVersion: data.rules.version,
    datasetVersion: data.version,
    datasetUpdated: data.updated,
  };
}
