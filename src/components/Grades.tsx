import type { Grade } from "@/lib/schema";

export function gradeClass(grade: Grade): string {
  if (grade === "S" || grade === "A") return "grade grade-good";
  if (grade === "B" || grade === "C") return "grade grade-mid";
  return "grade grade-low";
}

export function GradeLetter({ grade }: { grade: Grade }) {
  return <span className={gradeClass(grade)}>{grade}</span>;
}
