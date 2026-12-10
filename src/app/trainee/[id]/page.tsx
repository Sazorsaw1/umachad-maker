import Link from "next/link";
import { notFound } from "next/navigation";
import { GradeLetter } from "@/components/Grades";
import { ScenarioArt } from "@/components/ScenarioArt";
import { Thumb } from "@/components/Thumb";
import { dataset } from "@/lib/dataset";
import { STYLE_LABEL } from "@/lib/grades";

export function generateStaticParams() {
  return dataset.characters.map((character) => ({ id: character.id }));
}

export default async function TraineePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const character = dataset.characters.find((item) => item.id === id);
  if (!character) notFound();
  const image = dataset.images.find((item) => item.kind === "character" && item.entityId === character.id);
  const goals = dataset.goals.filter((goal) => goal.characterId === character.id);
  const horse = character.nameEn.replace(/ \([^)]*\)$/, "");
  const alternate = character.nameEn.includes("(");

  return (
    <div className="max-w-reading">
      <Link href="/" className="text-sm text-turf underline-offset-4 hover:underline">All trainees</Link>
      <div className="mt-4 flex items-start gap-4">
        <Thumb name={horse} alt={image?.alt ?? character.nameEn} icon={image?.icon} detail={image?.detail} size="detail" eager />
        <div>
          <h1 className="font-display text-3xl leading-tight">{horse}</h1>
          {character.titleEn ? (
            <p className="mt-1 text-sm font-medium text-ink">
              {alternate ? "Alternate outfit · " : ""}
              {character.titleEn}
            </p>
          ) : null}
          <p className="text-ink/60">{character.nameJp}</p>
          <p className="mt-1 text-sm">
            {character.preferredStyles.map((style) => STYLE_LABEL[style]).join(" / ")}
            {character.preferredStyles.length > 1 ? " (tied best grades; the plan uses the first)" : ""}
          </p>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div className="rounded-lg border border-line bg-card p-3">
          <dt className="text-ink/50">Turf / Dirt</dt>
          <dd><GradeLetter grade={character.aptitudes.turf} /> / <GradeLetter grade={character.aptitudes.dirt} /></dd>
        </div>
        <div className="rounded-lg border border-line bg-card p-3">
          <dt className="text-ink/50">Sprint / Mile</dt>
          <dd><GradeLetter grade={character.aptitudes.sprint} /> / <GradeLetter grade={character.aptitudes.mile} /></dd>
        </div>
        <div className="rounded-lg border border-line bg-card p-3">
          <dt className="text-ink/50">Medium / Long</dt>
          <dd><GradeLetter grade={character.aptitudes.medium} /> / <GradeLetter grade={character.aptitudes.long} /></dd>
        </div>
        <div className="rounded-lg border border-line bg-card p-3">
          <dt className="text-ink/50">Styles</dt>
          <dd>
            <GradeLetter grade={character.aptitudes.front} />
            <span className="text-ink/30"> </span>
            <GradeLetter grade={character.aptitudes.pace} />
            <span className="text-ink/30"> </span>
            <GradeLetter grade={character.aptitudes.late} />
            <span className="text-ink/30"> </span>
            <GradeLetter grade={character.aptitudes.end} />
          </dd>
        </div>
      </dl>

      <h2 className="mt-8 font-display text-2xl">Choose a scenario</h2>
      <ul className="mt-3 space-y-3">
        {dataset.scenarios.map((scenario) => {
          const count = scenario.keepsCharacterGoals ? goals.length : 0;
          return (
            <li key={scenario.id} className="overflow-hidden rounded-xl border border-line bg-card">
              <ScenarioArt
                name={scenario.nameEn}
                image={dataset.images.find((item) => item.kind === "scenario" && item.entityId === scenario.id)}
              />
              <div className="p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-medium">{scenario.nameEn}</h3>
                  <span className="text-sm text-ink/50">Since {scenario.globalStart}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-ink/75">{scenario.summary}</p>
                <p className="mt-2 text-xs text-ink/50">
                  {scenario.keepsCharacterGoals ? `${count} career goals in this dataset.` : "No fixed trainee goals."}
                  {" "}Caps {scenario.statCaps.speed}/{scenario.statCaps.stamina}/{scenario.statCaps.power}/{scenario.statCaps.guts}/{scenario.statCaps.wit}.
                </p>
                <Link
                  href={`/plan?character=${character.id}&scenario=${scenario.id}`}
                  className="mt-3 inline-block rounded-md bg-crimson px-3 py-2 text-sm text-paper"
                >
                  Plan this career
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
