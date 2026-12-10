import { imageConfig } from "@/config/images";

export function RaceThumb({
  name,
  grade,
  surface,
  bannerId,
  imagesOn,
  available,
}: {
  name: string;
  grade?: string;
  surface?: "turf" | "dirt";
  bannerId?: number;
  imagesOn: boolean;
  available: Set<number>;
}) {
  const show = imagesOn && imageConfig.enabled && bannerId != null && available.has(bannerId);
  if (show) {
    const src = `${imageConfig.publicPath}/races/${bannerId}.webp`;
    return (
      // Prebuilt race banner. The images flag and a missing file fall back to the grade placeholder.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        width={80}
        height={40}
        loading="lazy"
        decoding="async"
        className="h-10 w-20 shrink-0 rounded-md bg-line object-cover"
      />
    );
  }
  const turf = surface === "turf";
  const dirt = surface === "dirt";
  return (
    <span
      aria-hidden
      className={`grid h-10 w-20 shrink-0 place-items-center rounded-md text-center text-[10px] font-semibold uppercase leading-tight text-white ${
        turf ? "bg-[#1d6a45]" : dirt ? "bg-[#8a6230]" : "bg-[#5c534c]"
      }`}
    >
      <span>
        {grade ?? "Race"}
        {surface ? <span className="block font-medium normal-case opacity-90">{surface}</span> : null}
      </span>
    </span>
  );
}
