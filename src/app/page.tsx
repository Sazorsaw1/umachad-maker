import { TraineeList } from "@/components/TraineeList";
import { dataset } from "@/lib/dataset";

export default function HomePage() {
  return (
    <TraineeList
      characters={dataset.characters}
      images={dataset.images}
      version={dataset.version}
      updated={dataset.updated}
    />
  );
}
