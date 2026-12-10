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
      <p className="mt-3 text-sm text-ink/60">{scenario.nameEn}</p>
      <TraineeList
        characters={dataset.characters}
        images={dataset.images}
        scenarioId={scenario.id}
        version={dataset.version}
        updated={dataset.updated}
      />
    </div>
  );
}
