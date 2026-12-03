import type { Dataset } from "../dataset";
import { distanceClassOf, meetsGrade, turnLabel } from "../grades";
import type { Character, Goal, Grade, Race, Scenario, ScenarioEvent, Turn } from "../schema";

export type PlannedRace = {
  id: string;
  name: string;
  turn: number;
  kind: "goal" | "optional" | "scenario" | "ending";
  grade?: string;
  surface?: Race["surface"];
  distanceM?: number;
  distanceClass?: Race["distanceClass"];
  track?: string | null;
  fansWin?: number;
  requirement?: string;
  note?: string;
  locked: boolean;
  zeroEnergyRisk: boolean;
  verified?: boolean;
};

export type Warning = {
  id: string;
  severity: "warn" | "strong";
  turn?: number;
  text: string;
};

export type ScheduleRow =
  | {
      kind: "turn";
      turn: number;
      label: string;
      phase: Turn["phase"];
      races: PlannedRace[];
    }
  | {
      kind: "span";
      from: number;
      to: number;
      label: string;
      phase: Turn["phase"];
    };

export type ScheduleResult = {
  races: PlannedRace[];
  rows: ScheduleRow[];
  warnings: Warning[];
  notes: string[];
  goals: Array<Goal & { chosenRaceId?: string }>;
};

export type ScheduleOptions = {
  aptitudeThreshold: Grade;
  disabledRaceIds: string[];
  branchChoices: Record<string, string>;
};

function raceById(data: Dataset): Map<string, Race> {
  return new Map(data.races.map((r) => [r.id, r]));
}

export function aptitudeOk(character: Character, race: Race, threshold: Grade): boolean {
  const surface = race.surface === "turf" ? character.aptitudes.turf : character.aptitudes.dirt;
  const distance = character.aptitudes[race.distanceClass];
  return meetsGrade(surface, threshold) && meetsGrade(distance, threshold);
}

function optionalStreak(turns: number[], blocked: Set<number>): number[][] {
  const set = new Set(turns);
  const groups: number[][] = [];
  let current: number[] = [];
  const max = Math.max(0, ...turns, ...blocked);
  for (let turn = 1; turn <= max; turn += 1) {
    if (set.has(turn)) {
      current.push(turn);
    } else {
      if (current.length) groups.push(current);
      current = [];
    }
  }
  if (current.length) groups.push(current);
  return groups;
}

function wouldStreak(optionalTurns: number[], blocked: Set<number>, turn: number, limit: number): boolean {
  const groups = optionalStreak([...optionalTurns, turn], blocked);
  return groups.some((group) => group.length >= limit && group.includes(turn));
}

function pickAlternative(goal: Goal, character: Character, races: Map<string, Race>, choice?: string): string | undefined {
  const alts = goal.alternatives ?? [];
  if (alts.length === 0) return undefined;
  if (choice && alts.some((alt) => alt.raceId === choice)) return choice;
  const ranked = [...alts].sort((a, b) => {
    const ra = races.get(a.raceId);
    const rb = races.get(b.raceId);
    const sa = ra ? fitScore(character, ra) : -1;
    const sb = rb ? fitScore(character, rb) : -1;
    return sb - sa || a.raceId.localeCompare(b.raceId);
  });
  return ranked[0]?.raceId;
}

function fitScore(character: Character, race: Race): number {
  const surface = race.surface === "turf" ? character.aptitudes.turf : character.aptitudes.dirt;
  const distance = character.aptitudes[race.distanceClass];
  const rank = (grade: Grade) => 8 - ["S", "A", "B", "C", "D", "E", "F", "G"].indexOf(grade);
  return rank(surface) + rank(distance);
}

export function buildSchedule(
  data: Dataset,
  character: Character,
  scenario: Scenario,
  options: ScheduleOptions,
): ScheduleResult {
  const rules = data.rules;
  const races = raceById(data);
  const notes: string[] = [];
  const goals = data.goals
    .filter((g) => g.characterId === character.id && g.scenarioIds.includes(scenario.id))
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

  const planned: PlannedRace[] = [];
  const taken = new Set<number>();
  const goalTurns = new Set<number>();
  const chosenGoals: Array<Goal & { chosenRaceId?: string }> = [];

  if (!scenario.keepsCharacterGoals) {
    notes.push(`${scenario.nameEn} has no fixed trainee goals. The schedule is optional races plus the scenario ending.`);
  }

  for (const goal of goals) {
    if (goal.type === "race") {
      const chosen = pickAlternative(goal, character, races, options.branchChoices[goal.id]);
      chosenGoals.push({ ...goal, chosenRaceId: chosen });
      const race = chosen ? races.get(chosen) : undefined;
      if (!race || !chosen) continue;
      planned.push({
        id: race.id,
        name: race.name,
        turn: race.turn,
        kind: "goal",
        grade: race.grade,
        surface: race.surface,
        distanceM: race.distanceM,
        distanceClass: race.distanceClass,
        track: race.track,
        fansWin: race.fansWin,
        requirement: goal.requirement,
        locked: true,
        zeroEnergyRisk: false,
      });
      taken.add(race.turn);
      goalTurns.add(race.turn);
      if ((goal.alternatives?.length ?? 0) > 1) {
        const others = (goal.alternatives ?? []).filter((alt) => alt.raceId !== chosen).map((alt) => races.get(alt.raceId)?.name).filter(Boolean);
        notes.push(`${goal.requirement}. This plan uses ${race.name}. Other branch: ${others.join(", ")}.`);
      }
    } else {
      chosenGoals.push(goal);
    }
  }

  const events = data.events.filter((event) => event.scenarioId === scenario.id);
  for (const event of events) {
    planned.push(eventRace(event));
    if (event.kind !== "scenario-event") taken.add(event.turn);
  }

  const disabled = new Set(options.disabledRaceIds);
  const optionalPool = data.races.filter((race) => {
    if (race.goalOnly) return false;
    if (!["G1", "G2", "G3"].includes(race.grade)) return false;
    if (disabled.has(race.id)) return false;
    if (planned.some((row) => row.id === race.id)) return false;
    const turn = data.turns.find((t) => t.turn === race.turn);
    if (!turn || turn.phase === "pre-debut" || turn.phase === "finale") return false;
    if (taken.has(race.turn)) return false;
    return aptitudeOk(character, race, options.aptitudeThreshold);
  });

  const optionalTurns: number[] = [];

  const place = (race: Race, allowStreak: boolean, allowSummer: boolean): boolean => {
    const turn = data.turns.find((t) => t.turn === race.turn);
    if (!turn) return false;
    if (!allowSummer && turn.phase === "summer" && rules.optional.avoidSummerUnlessNeeded) return false;
    if (!allowStreak && wouldStreak(optionalTurns, goalTurns, race.turn, rules.optional.preferStreakBelow)) return false;
    if (taken.has(race.turn)) return false;
    planned.push({
      id: race.id,
      name: race.name,
      turn: race.turn,
      kind: "optional",
      grade: race.grade,
      surface: race.surface,
      distanceM: race.distanceM,
      distanceClass: race.distanceClass,
      track: race.track,
      fansWin: race.fansWin,
      locked: false,
      zeroEnergyRisk: false,
      note: race.fansSource === "grade-median" ? "Fan reward is the median for this grade, not a per-race figure." : undefined,
    });
    taken.add(race.turn);
    optionalTurns.push(race.turn);
    return true;
  };

  const fansBefore = (turn: number) =>
    planned.filter((race) => race.turn <= turn && race.kind !== "scenario" && race.kind !== "ending").reduce((sum, race) => sum + (race.fansWin ?? 0), 0);

  for (const goal of chosenGoals) {
    if (goal.type === "fans" && goal.fans) {
      const help = optionalPool
        .filter((race) => race.turn <= goal.turn)
        .sort((a, b) => scoreOptional(a, character, rules, true) - scoreOptional(b, character, rules, true) || a.id.localeCompare(b.id));
      // scoreOptional returns higher as better, so sort desc
      help.sort((a, b) => scoreOptional(b, character, rules, true) - scoreOptional(a, character, rules, true) || a.id.localeCompare(b.id));
      for (const race of help) {
        if (fansBefore(goal.turn) >= goal.fans) break;
        if (planned.some((row) => row.id === race.id)) continue;
        if (!place(race, false, false)) place(race, false, true) || place(race, true, true);
      }
      const got = fansBefore(goal.turn);
      if (got < goal.fans) {
        notes.push(
          `${goal.requirement} by ${labelForTurn(data, goal.turn)} is short in this G1–G3 calendar (about ${got.toLocaleString()} fans from planned graded races, counting a win). OP and Pre-OP races are not in this dataset and are how a real run usually closes a small gap.`,
        );
      }
    }
    if (goal.type === "race-count" && goal.count && goal.grade) {
      const matching = () =>
        planned.filter(
          (race) =>
            race.turn <= goal.turn &&
            race.grade === goal.grade &&
            (race.kind === "goal" || race.kind === "optional"),
        ).length;
      const help = optionalPool
        .filter((race) => race.turn <= goal.turn && race.grade === goal.grade)
        .sort((a, b) => scoreOptional(b, character, rules, true) - scoreOptional(a, character, rules, true) || a.id.localeCompare(b.id));
      for (const race of help) {
        if (matching() >= goal.count) break;
        if (planned.some((row) => row.id === race.id)) continue;
        if (!place(race, false, false)) place(race, true, true);
      }
      if (matching() < goal.count) {
        notes.push(
          `${goal.requirement} before ${labelForTurn(data, goal.turn)}: the graded calendar only places ${matching()} matching race${matching() === 1 ? "" : "s"} so far.`,
        );
      }
    }
  }

  const extras = optionalPool
    .filter((race) => !planned.some((row) => row.id === race.id))
    .sort((a, b) => scoreOptional(b, character, rules, false) - scoreOptional(a, character, rules, false) || a.id.localeCompare(b.id));
  let added = 0;
  for (const race of extras) {
    if (added >= rules.optional.extraRaces) break;
    if (place(race, false, false)) added += 1;
  }

  const raceTurns = new Set(planned.filter((race) => race.kind !== "scenario").map((race) => race.turn));
  for (const race of planned) {
    if (race.kind !== "optional") continue;
    if (raceTurns.has(race.turn - 1)) race.zeroEnergyRisk = true;
  }

  const warnings = fatigueWarnings(
    planned.map((race) => ({ turn: race.turn, kind: race.kind, zeroEnergyRisk: race.zeroEnergyRisk, name: race.name })),
    rules,
  );

  planned.sort((a, b) => a.turn - b.turn || a.name.localeCompare(b.name));
  return { races: planned, rows: collapseRows(data.turns, planned), warnings, notes, goals: chosenGoals };
}

function scoreOptional(race: Race, character: Character, rules: Dataset["rules"], helpsGoal: boolean): number {
  const weights = rules.raceWeights;
  const aptitude = fitScore(character, race);
  const grade = rules.gradeValue[race.grade] ?? 1;
  const summer = 0;
  return (
    weights.aptitude * aptitude +
    weights.goalHelp * (helpsGoal ? 1 : 0) +
    weights.grade * grade -
    weights.conflict * summer
  );
}

function eventRace(event: ScenarioEvent): PlannedRace {
  return {
    id: event.id,
    name: event.name,
    turn: event.turn,
    kind: event.kind === "ending" ? "ending" : "scenario",
    requirement: event.note,
    note: event.verified ? undefined : "Ending details are only partly verified.",
    locked: true,
    zeroEnergyRisk: false,
    verified: event.verified,
  };
}

function labelForTurn(data: Dataset, turn: number): string {
  const row = data.turns.find((t) => t.turn === turn);
  return row ? turnLabel(row) : `turn ${turn}`;
}

export function collapseRows(turns: Turn[], races: PlannedRace[]): ScheduleRow[] {
  const byTurn = new Map<number, PlannedRace[]>();
  for (const race of races) {
    const list = byTurn.get(race.turn) ?? [];
    list.push(race);
    byTurn.set(race.turn, list);
  }
  const rows: ScheduleRow[] = [];
  let spanStart: Turn | null = null;
  let spanEnd: Turn | null = null;
  const flush = () => {
    if (!spanStart || !spanEnd) return;
    const same = spanStart.turn === spanEnd.turn;
    const phaseNote = spanStart.phase === "summer" ? "Summer camp" : spanStart.phase === "pre-debut" ? "Before the debut" : "Training and rest";
    rows.push({
      kind: "span",
      from: spanStart.turn,
      to: spanEnd.turn,
      phase: spanStart.phase,
      label: same ? `${turnLabel(spanStart)} · ${phaseNote.toLowerCase()}` : `${turnLabel(spanStart)} – ${turnLabel(spanEnd)} · ${phaseNote.toLowerCase()}`,
    });
    spanStart = null;
    spanEnd = null;
  };
  for (const turn of turns) {
    const here = byTurn.get(turn.turn);
    if (!here || here.length === 0) {
      if (!spanStart) spanStart = turn;
      spanEnd = turn;
      continue;
    }
    flush();
    rows.push({ kind: "turn", turn: turn.turn, label: turnLabel(turn), phase: turn.phase, races: here });
  }
  flush();
  return rows;
}

export type WarningInput = { turn: number; kind: PlannedRace["kind"]; zeroEnergyRisk?: boolean; name: string };

export function fatigueWarnings(races: WarningInput[], rules: Dataset["rules"]): Warning[] {
  const warnings: Warning[] = [];
  const optional = new Set(races.filter((race) => race.kind === "optional").map((race) => race.turn));
  const max = Math.max(0, ...races.map((race) => race.turn));
  let run: number[] = [];
  const flush = () => {
    if (run.length >= rules.warnings.streakWarn) {
      const strong = run.length >= rules.warnings.streakStrong;
      const key = strong ? "4" : "3";
      const odds = rules.warnings.withEnergy[key];
      warnings.push({
        id: `streak-${run[0]}`,
        severity: strong ? "strong" : "warn",
        turn: run[0],
        text: strong
          ? `${run.length} optional races in a row (turns ${run.join(", ")}). With energy left, mood down is reported at about ${Math.round((odds?.moodDown ?? 1) * 100)}% and a random stat loss is possible. ${rules.warnings.note}`
          : `3 optional races in a row (turns ${run.join(", ")}). With energy left, mood down is reported at about ${Math.round((odds?.moodDown ?? 0.6) * 100)}%. ${rules.warnings.note}`,
      });
    }
    run = [];
  };
  for (let turn = 1; turn <= max; turn += 1) {
    if (optional.has(turn)) run.push(turn);
    else flush();
  }
  flush();

  for (const race of races) {
    if (race.kind !== "optional" || !race.zeroEnergyRisk) continue;
    const runLength = streakLengthEndingAt(optional, race.turn);
    const key = String(Math.min(4, Math.max(1, runLength)));
    const odds = rules.warnings.zeroEnergy[key];
    warnings.push({
      id: `energy-${race.turn}-${race.name}`,
      severity: runLength >= rules.warnings.streakStrong ? "strong" : "warn",
      turn: race.turn,
      text: `${race.name} follows another race. If you reach it at zero energy, mood down is reported around ${Math.round((odds?.moodDown ?? 0.2) * 100)}%. Goal races themselves are not penalized.`,
    });
  }
  return warnings;
}

function streakLengthEndingAt(optional: Set<number>, turn: number): number {
  let length = 0;
  for (let cursor = turn; optional.has(cursor); cursor -= 1) length += 1;
  return length;
}

export function longestPlannedMeters(races: PlannedRace[]): number {
  return races.reduce((max, race) => {
    if (race.kind === "scenario" || race.kind === "ending") return max;
    return Math.max(max, race.distanceM ?? 0);
  }, 0);
}

export { distanceClassOf };
