import { PlanClient } from "@/components/PlanClient";

export default async function PlanPage({
  searchParams,
}: {
  searchParams: Promise<{ character?: string; scenario?: string }>;
}) {
  const params = await searchParams;
  return <PlanClient characterId={params.character ?? ""} scenarioId={params.scenario ?? ""} />;
}
