import { BoxClient } from "@/components/BoxClient";
import { dataset } from "@/lib/dataset";

export default function BoxPage() {
  return <BoxClient cards={dataset.supportCards} images={dataset.images} />;
}
