import type { DistanceClass, Grade, Style } from "./schema";

export const GRADE_ORDER: Grade[] = ["S", "A", "B", "C", "D", "E", "F", "G"];

export function gradeRank(grade: Grade): number {
  return GRADE_ORDER.indexOf(grade);
}

/** True when `grade` is at least as good as `threshold` (S is best). */
export function meetsGrade(grade: Grade, threshold: Grade): boolean {
  return gradeRank(grade) <= gradeRank(threshold);
}

export const DISTANCES: DistanceClass[] = ["sprint", "mile", "medium", "long"];

const DISTANCE_LENGTH: Record<DistanceClass, number> = {
  sprint: 1,
  mile: 2,
  medium: 3,
  long: 4,
};

export function longestStrongDistance(
  aptitudes: Record<DistanceClass, Grade>,
): DistanceClass {
  let bestRank = Math.min(...DISTANCES.map((d) => gradeRank(aptitudes[d])));
  const tied = DISTANCES.filter((d) => gradeRank(aptitudes[d]) === bestRank);
  return tied.sort((a, b) => DISTANCE_LENGTH[b] - DISTANCE_LENGTH[a])[0];
}

export function distanceClassOf(meters: number): DistanceClass {
  if (meters <= 1400) return "sprint";
  if (meters <= 1800) return "mile";
  if (meters <= 2400) return "medium";
  return "long";
}

export const STYLE_LABEL: Record<Style, string> = {
  front: "Front Runner",
  pace: "Pace Chaser",
  late: "Late Surger",
  end: "End Closer",
};

export const DISTANCE_LABEL: Record<DistanceClass, string> = {
  sprint: "Sprint",
  mile: "Mile",
  medium: "Medium",
  long: "Long",
};

export const MONTHS = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const YEAR_LABEL: Record<string, string> = {
  junior: "Junior",
  classic: "Classic",
  senior: "Senior",
  finale: "Finale",
};

export function turnLabel(turn: {
  year: string;
  month: number | null;
  half: "early" | "late" | null;
}): string {
  if (turn.year === "finale" || turn.month == null || turn.half == null) return "Finale";
  const half = turn.half === "early" ? "Early" : "Late";
  return `${YEAR_LABEL[turn.year]} · ${half} ${MONTHS[turn.month]}`;
}

export function initials(name: string): string {
  const parts = name.replace(/[^A-Za-z0-9 .]/g, " ").split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
