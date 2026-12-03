import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-ink/10 bg-ink text-paper">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-display text-lg tracking-tight">
          UmaChad Maker
        </Link>
        <nav className="flex items-center gap-4 text-sm text-paper/80">
          <Link href="/" className="hover:text-paper">Trainees</Link>
          <Link href="/box" className="hover:text-paper">Card box</Link>
          <Link href="/about" className="hover:text-paper">About</Link>
        </nav>
      </div>
    </header>
  );
}
