import Link from "next/link";
import { ScenarioArt } from "@/components/ScenarioArt";
import { dataset } from "@/lib/dataset";

export default function HomePage() {
  return (
    <div className="max-w-reading">
      <h1 className="font-display text-3xl leading-tight text-ink sm:text-4xl">Pick a scenario.</h1>
      <p className="mt-3 text-base leading-relaxed text-ink/80">
        Global server only. Choose a career scenario, then a trainee. UmaChad Maker can suggest a six-card deck, a race schedule, and stat targets.
      </p>
      <p className="mt-2 text-sm text-ink/60">Dataset {dataset.version} · {dataset.updated}</p>
      <ul className="mt-6 space-y-3">
        {dataset.scenarios.map((scenario) => (
          <li key={scenario.id} className="overflow-hidden rounded-xl border border-line bg-card">
            <ScenarioArt
              name={scenario.nameEn}
              image={dataset.images.find((image) => image.kind === "scenario" && image.entityId === scenario.id)}
            />
            <div className="p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-medium">{scenario.nameEn}</h2>
                <span className="text-sm text-ink/50">Since {scenario.globalStart}</span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-ink/75">{scenario.summary}</p>
              <p className="mt-2 text-xs text-ink/50">
                {scenario.keepsCharacterGoals ? "Keeps this trainee's career goals." : "No fixed trainee goals."}
                {" "}Caps {scenario.statCaps.speed}/{scenario.statCaps.stamina}/{scenario.statCaps.power}/{scenario.statCaps.guts}/{scenario.statCaps.wit}.
              </p>
              <Link
                href={`/scenario/${scenario.id}`}
                className="mt-3 inline-block rounded-md bg-crimson px-3 py-2 text-sm text-paper"
              >
                Choose a trainee
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
