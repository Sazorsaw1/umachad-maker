import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
  return (
    <header className="border-b border-white/10 bg-chrome text-on-chrome">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-display text-lg tracking-tight">
          UmaChad Maker
        </Link>
        <nav className="flex items-center gap-4 text-sm text-on-chrome/80">
          <Link href="/" className="hover:text-on-chrome">Scenarios</Link>
          <Link href="/box" className="hover:text-on-chrome">Card box</Link>
          <Link href="/about" className="hover:text-on-chrome">About</Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
