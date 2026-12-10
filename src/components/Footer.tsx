import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-[#1c1714] text-[#f4efe6]">
      <div className="mx-auto max-w-reading px-4 py-8 text-sm leading-relaxed text-[#f4efe6]/85">
        <p>
          UmaChad Maker is an unofficial fan project. It is not affiliated with or endorsed by Cygames, Inc.
          Umamusume: Pretty Derby and all related characters, names, and artwork are trademarks and copyright of Cygames, Inc.
        </p>
        <p className="mt-3">
          Images are small thumbnails used only to identify game content, and they will be removed on request.
          Recommendations are heuristics, not a promise that a plan will win.
        </p>
        <p className="mt-4">
          <Link className="underline decoration-[#e0c07a]/70 underline-offset-4" href="/about">
            About
          </Link>
        </p>
      </div>
    </footer>
  );
}
