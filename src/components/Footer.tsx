import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-ink text-paper">
      <div className="mx-auto max-w-reading px-4 py-8 text-sm leading-relaxed text-paper/85">
        <p>
          UmaChad Maker is an unofficial fan project. It is not affiliated with or endorsed by Cygames, Inc.
          Umamusume: Pretty Derby and all related characters, names, and artwork are trademarks and copyright of Cygames, Inc.
        </p>
        <p className="mt-3">
          Images are small thumbnails used only to identify game content, and they will be removed on request.
          Data is compiled from community sources, which are credited in the repository. Recommendations are heuristics, not a promise that a plan will win.
        </p>
        <p className="mt-4">
          <Link className="underline decoration-gold/70 underline-offset-4" href="/about">
            About, sources, and the image takedown path
          </Link>
        </p>
      </div>
    </footer>
  );
}
