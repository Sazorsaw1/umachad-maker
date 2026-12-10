import { z } from "zod";

export const SCHEMA_VERSION = 1;

const grade = z.enum(["S", "A", "B", "C", "D", "E", "F", "G"]);
const style = z.enum(["front", "pace", "late", "end"]);
const distance = z.enum(["sprint", "mile", "medium", "long"]);
const surface = z.enum(["turf", "dirt"]);
const year = z.enum(["junior", "classic", "senior", "finale"]);
const half = z.enum(["early", "late"]);
const stats = z.object({
  speed: z.number(),
  stamina: z.number(),
  power: z.number(),
  guts: z.number(),
  wit: z.number(),
});

const envelope = {
  version: z.string().min(1),
  updated: z.string().min(4),
  schemaVersion: z.literal(SCHEMA_VERSION),
};

export const metaSchema = z.object({
  ...envelope,
  server: z.literal("global"),
  note: z.string(),
  counts: z.object({
    characters: z.number().int().positive(),
    supportCards: z.number().int().positive(),
    races: z.number().int().positive(),
    goals: z.number().int().positive(),
    skills: z.number().int().positive(),
    scenarios: z.number().int().positive(),
  }),
});

export const characterSchema = z.object({
  id: z.string().min(1),
  nameEn: z.string().min(1),
  nameJp: z.string().min(1),
  titleEn: z.string(),
  rarity: z.number().int(),
  globalRelease: z.string(),
  cardId: z.number().int(),
  charId: z.number().int(),
  aptitudes: z.object({
    turf: grade,
    dirt: grade,
    sprint: grade,
    mile: grade,
    medium: grade,
    long: grade,
    front: grade,
    pace: grade,
    late: grade,
    end: grade,
  }),
  preferredStyles: z.array(style).min(1),
  defaultStyle: style,
  uniqueSkillId: z.string().nullable(),
  gametoraUrl: z.string().url(),
  sources: z.array(z.string()).min(1),
  verified: z.boolean(),
});

export const charactersFileSchema = z.object({
  ...envelope,
  characters: z.array(characterSchema).min(1),
});

export const supportCardSchema = z.object({
  id: z.string().min(1),
  nameEn: z.string().min(1),
  titleEn: z.string(),
  nameJp: z.string(),
  titleJp: z.string(),
  characterId: z.string().nullable(),
  rarity: z.enum(["SSR", "SR", "R"]),
  type: z.enum(["speed", "stamina", "power", "guts", "wit", "friend", "group"]),
  globalRelease: z.string(),
  supportId: z.number().int(),
  charId: z.number().int(),
  effects: z.record(z.number()),
  hintSkillIds: z.array(z.string()),
  scenarioLinkIds: z.array(z.string()),
  mlbLevel: z.number().int(),
  gametoraUrl: z.string().url(),
  sources: z.array(z.string()).min(1),
});

export const supportCardsFileSchema = z.object({
  ...envelope,
  supportCards: z.array(supportCardSchema).min(1),
});

export const raceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  nameJp: z.string(),
  grade: z.string(),
  surface: surface,
  distanceM: z.number().int().nonnegative(),
  distanceClass: distance,
  year: year,
  month: z.number().int().nullable(),
  half: half.nullable(),
  turn: z.number().int(),
  track: z.string().nullable(),
  trackVerified: z.boolean(),
  fansWin: z.number().int().nonnegative(),
  fansSource: z.string(),
  fansNeeded: z.number().int().nonnegative(),
  raceId: z.number().int().optional(),
  bannerId: z.number().int().optional(),
  goalOnly: z.boolean().optional(),
  sources: z.array(z.string()).min(1),
});

export const racesFileSchema = z.object({
  ...envelope,
  races: z.array(raceSchema).min(1),
});

export const goalSchema = z.object({
  id: z.string().min(1),
  characterId: z.string(),
  scenarioIds: z.array(z.string()).min(1),
  order: z.number().int(),
  turn: z.number().int(),
  type: z.enum(["race", "fans", "race-count", "unknown"]),
  requirement: z.string().min(1),
  interpreted: z.boolean(),
  sources: z.array(z.string()).min(1),
  fans: z.number().int().optional(),
  count: z.number().int().optional(),
  grade: z.string().optional(),
  placement: z.number().int().optional(),
  alternatives: z
    .array(
      z.object({
        raceId: z.string(),
        turn: z.number().int(),
        placement: z.number().int(),
        fansNeeded: z.number().int(),
      }),
    )
    .optional(),
});

export const goalsFileSchema = z.object({
  ...envelope,
  goals: z.array(goalSchema).min(1),
});

export const skillSchema = z.object({
  id: z.string(),
  nameEn: z.string(),
  nameJp: z.string().nullable(),
  rarity: z.enum(["white", "gold", "unique"]),
  distances: z.array(distance),
  styles: z.array(style),
  isRecovery: z.boolean(),
  description: z.string(),
  sources: z.array(z.string()).min(1),
});

export const skillsFileSchema = z.object({
  ...envelope,
  skills: z.array(skillSchema),
});

export const scenarioSchema = z.object({
  id: z.string(),
  nameEn: z.string(),
  nameJp: z.string(),
  globalStart: z.string(),
  summary: z.string(),
  mechanic: z.string(),
  statCaps: stats,
  hardCap: z.number(),
  linkedCharacters: z.array(z.string()),
  keepsCharacterGoals: z.boolean(),
  ending: z.enum(["ura", "climax", "grandmasters"]),
  sources: z.array(z.string()).min(1),
});

export const scenariosFileSchema = z.object({
  ...envelope,
  scenarios: z.array(scenarioSchema).min(1),
});

export const turnSchema = z.object({
  turn: z.number().int(),
  year: year,
  month: z.number().int().nullable(),
  half: half.nullable(),
  phase: z.enum(["pre-debut", "normal", "summer", "finale"]),
});

export const turnsFileSchema = z.object({
  ...envelope,
  turns: z.array(turnSchema).min(70),
});

export const scenarioEventSchema = z.object({
  id: z.string(),
  scenarioId: z.string(),
  name: z.string(),
  turn: z.number().int(),
  kind: z.enum(["scenario-race", "scenario-event", "ending"]),
  note: z.string(),
  verified: z.boolean(),
});

export const scenarioEventsFileSchema = z.object({
  ...envelope,
  events: z.array(scenarioEventSchema),
});

export const imageSchema = z.object({
  id: z.string(),
  kind: z.enum(["character", "support-card", "race"]),
  entityId: z.string(),
  alt: z.string(),
  icon: z.string(),
  detail: z.string(),
  sourceSite: z.string(),
  retrieved: z.string(),
  credit: z.string(),
});

export const imagesFileSchema = z.object({
  ...envelope,
  credit: z.string(),
  sourceSite: z.string(),
  retrieved: z.string(),
  note: z.string(),
  images: z.array(imageSchema),
});

const partialStats = z.object({
  speed: z.number().optional(),
  stamina: z.number().optional(),
  power: z.number().optional(),
  guts: z.number().optional(),
  wit: z.number().optional(),
});

export const rulesSchema = z.object({
  id: z.string(),
  version: z.string(),
  schemaVersion: z.literal(SCHEMA_VERSION),
  updated: z.string(),
  lastReviewed: z.string(),
  deckSize: z.number().int().positive(),
  maxPerType: z.number().int().positive(),
  maxFriendOrGroup: z.number().int().nonnegative(),
  scenarioLinkMinRatio: z.number(),
  borrowSlots: z.number().int().nonnegative(),
  defaultAptitudeThreshold: grade,
  aptitudeRank: z.array(grade).length(8),
  cardWeights: z.object({
    type: z.number(),
    specialty: z.number(),
    effects: z.number(),
    hints: z.number(),
    link: z.number(),
    raceBonus: z.number(),
  }),
  raceWeights: z.object({
    aptitude: z.number(),
    goalHelp: z.number(),
    bonus: z.number(),
    grade: z.number(),
    conflict: z.number(),
  }),
  optional: z.object({
    extraRaces: z.number().int().nonnegative(),
    avoidSummerUnlessNeeded: z.boolean(),
    preferStreakBelow: z.number().int(),
  }),
  warnings: z.object({
    streakWarn: z.number().int(),
    streakStrong: z.number().int(),
    note: z.string(),
    withEnergy: z.record(z.object({ moodDown: z.number(), statLoss: z.number(), skinOutbreak: z.number() })),
    zeroEnergy: z.record(z.object({ moodDown: z.number(), statLoss: z.number(), skinOutbreak: z.number() })),
  }),
  statBaselines: z.object({
    sprint: stats,
    mile: stats,
    medium: stats,
    long: stats,
  }),
  staminaByMeters: z.array(z.object({ minMeters: z.number(), stamina: z.number() })),
  styleAdjust: z.object({
    front: stats,
    pace: stats,
    late: stats,
    end: stats,
  }),
  needWeights: z.object({
    sprint: stats,
    mile: stats,
    medium: stats,
    long: stats,
  }),
  styleNeedAdjust: z.object({
    front: partialStats,
    pace: partialStats,
    late: partialStats,
    end: partialStats,
  }),
  gradeValue: z.record(z.number()),
  sources: z.array(z.string()).min(1),
});

export type Grade = z.infer<typeof grade>;
export type Style = z.infer<typeof style>;
export type DistanceClass = z.infer<typeof distance>;
export type Character = z.infer<typeof characterSchema>;
export type SupportCard = z.infer<typeof supportCardSchema>;
export type Race = z.infer<typeof raceSchema>;
export type Goal = z.infer<typeof goalSchema>;
export type Skill = z.infer<typeof skillSchema>;
export type Scenario = z.infer<typeof scenarioSchema>;
export type Turn = z.infer<typeof turnSchema>;
export type ScenarioEvent = z.infer<typeof scenarioEventSchema>;
export type ImageRecord = z.infer<typeof imageSchema>;
export type Rules = z.infer<typeof rulesSchema>;
export type StatBlock = z.infer<typeof stats>;
