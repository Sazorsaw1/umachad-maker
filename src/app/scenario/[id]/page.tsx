import Link from "next/link";
import { notFound } from "next/navigation";
import { TraineeList } from "@/components/TraineeList";
import { dataset } from "@/lib/dataset";

export function generateStaticParams() {
  return dataset.scenarios.map((scenario) => ({ id: scenario.id }));
}

export default async function ScenarioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scenario = dataset.scenarios.find((item) => item.id === id);
  if (!scenario) notFound();

  return (
    <div>
      <Link href="/" className="text-sm text-turf underline-offset-4 hover:underline">All scenarios</Link>
      <div className="mt-4 max-w-reading">
        <p className="text-sm text-ink/60">Since {scenario.globalStart}</p>
        <h1 className="font-display text-3xl leading-tight">{scenario.nameEn}</h1>
        <p className="text-ink/60">{scenario.nameJp}</p>
        <p className="mt-3 text-sm leading-relaxed text-ink/80">{scenario.summary}</p>
        <p className="mt-2 text-xs text-ink/50">
          Caps {scenario.statCaps.speed}/{scenario.statCaps.stamina}/{scenario.statCaps.power}/{scenario.statCaps.guts}/{scenario.statCaps.wit}.
        </p>
      </div>
      <div className="mt-8">
        <TraineeList
          characters={dataset.characters}
          images={dataset.images}
          version={dataset.version}
          updated={dataset.updated}
          scenarioId={scenario.id}
        />
      </div>
    </div>
  );
}
