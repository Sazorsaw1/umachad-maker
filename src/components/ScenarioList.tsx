import Link from "next/link";
import type { Scenario } from "@/lib/schema";

export function ScenarioList({ scenarios }: { scenarios: Scenario[] }) {
  return (
    <div className="max-w-reading">
      <h1 className="font-display text-3xl leading-tight sm:text-4xl">Pick a scenario.</h1>
      <p className="mt-3 text-base leading-relaxed text-ink/80">
        Choose the career first. You will pick the trainee after that, then build a deck.
      </p>
      <ul className="mt-6 space-y-3">
        {scenarios.map((scenario) => (
          <li key={scenario.id}>
            <Link
              href={`/scenario/${scenario.id}`}
              className="block rounded-xl border border-line bg-card p-4 hover:border-turf"
            >
              <span className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium">{scenario.nameEn}</span>
                <span className="text-sm text-ink/50">Since {scenario.globalStart}</span>
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-ink/75">{scenario.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
