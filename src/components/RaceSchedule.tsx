"use client";

import { RaceThumb } from "@/components/RaceThumb";
import { dataset } from "@/lib/dataset";
import { raceMark } from "@/lib/race-image";
import type { ImageRecord } from "@/lib/schema";
import type { ScheduleResult } from "@/lib/schedule/schedule";

const rowTone = {
  goal: "border-l-crimson bg-crimson/10",
  added: "border-l-gold bg-gold/15",
  scenario: "border-l-turf bg-turf/10",
} as const;

const badgeTone = {
  goal: "bg-crimson text-paper",
  added: "bg-gold text-paper",
  scenario: "bg-turf text-paper",
} as const;

export function RaceSchedule({
  schedule,
  imagesById,
  disabledCount,
  onBranch,
  onDrop,
  onRestore,
}: {
  schedule: ScheduleResult;
  imagesById: Map<string, ImageRecord>;
  disabledCount: number;
  onBranch: (goalId: string, raceId: string) => void;
  onDrop: (raceId: string) => void;
  onRestore: () => void;
}) {
  return (
    <section className="mt-8 max-w-reading">
      <h2 className="font-display text-2xl">Race schedule</h2>
      <p className="mt-1 text-sm text-ink/70">
        Required career goals stay on the calendar. Added races are optional suggestions you can drop. Empty stretches are training and rest.
      </p>
      {schedule.notes.map((note) => <p key={note} className="mt-2 text-sm text-ink/80">{note}</p>)}
      {schedule.goals.filter((goal) => (goal.alternatives?.length ?? 0) > 1).map((goal) => (
        <label key={goal.id} className="mt-3 block text-sm">
          Branch · {goal.requirement}
          <select
            className="mt-1 block w-full rounded border border-line bg-card px-2 py-2"
            value={goal.chosenRaceId ?? ""}
            onChange={(event) => onBranch(goal.id, event.target.value)}
          >
            {(goal.alternatives ?? []).map((alt) => {
              const race = dataset.races.find((item) => item.id === alt.raceId);
              return <option key={alt.raceId} value={alt.raceId}>{race?.name ?? alt.raceId}</option>;
            })}
          </select>
        </label>
      ))}
      {schedule.warnings.map((warning) => (
        <p key={warning.id} className={`mt-3 rounded-md px-3 py-2 text-sm ${warning.severity === "strong" ? "bg-crimson/10 text-crimson" : "bg-gold/15 text-ink"}`}>
          {warning.text}
        </p>
      ))}
      <ol className="mt-4 space-y-2">
        {schedule.rows.map((row) => {
          if (row.kind === "span") {
            return <li key={`${row.from}-${row.to}`} className="px-1 text-sm text-ink/60">{row.label}</li>;
          }
          return (
            <li key={row.turn} className="rounded-xl border border-line bg-card p-3">
              <p className="text-xs uppercase tracking-wide text-ink/60">{row.label}{row.phase === "summer" ? " · summer camp" : ""}</p>
              <ul className="mt-2 space-y-2">
                {row.races.map((race) => {
                  const mark = raceMark(race.kind);
                  const image = imagesById.get(race.id);
                  return (
                    <li key={race.id} className={`flex gap-3 rounded-lg border border-line border-l-4 p-2 ${rowTone[mark.tone]}`}>
                      <RaceThumb race={race} icon={image?.icon} />
                      <div className="min-w-0">
                        <p className="font-medium leading-snug">
                          <span className={`mr-2 inline-block rounded px-1.5 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wide ${badgeTone[mark.tone]}`}>
                            {mark.badge}
                          </span>
                          {race.name}
                        </p>
                        <p className="text-sm text-ink/70">
                          {race.grade ? `${race.grade}` : race.kind === "ending" ? "Ending" : "Scenario"}
                          {race.distanceM ? ` · ${race.surface} ${race.distanceM}m` : ""}
                          {race.track ? ` · ${race.track}` : ""}
                        </p>
                        {race.requirement && <p className="text-sm text-ink/75">{race.requirement}</p>}
                        {race.note && <p className="text-sm text-ink/60">{race.note}</p>}
                        {race.zeroEnergyRisk && <p className="text-sm text-crimson">Back-to-back race. Watch your energy.</p>}
                        {race.kind === "optional" && (
                          <button type="button" className="mt-1 text-xs text-crimson underline" onClick={() => onDrop(race.id)}>
                            Drop this race
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
      {disabledCount > 0 && (
        <button type="button" className="mt-3 text-sm text-turf underline" onClick={onRestore}>
          Restore dropped races
        </button>
      )}
    </section>
  );
}
