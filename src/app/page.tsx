import { ScenarioList } from "@/components/ScenarioList";
import { dataset } from "@/lib/dataset";

export default function HomePage() {
  return <ScenarioList scenarios={dataset.scenarios} />;
}
