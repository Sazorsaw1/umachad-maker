import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
  return (
    <header className="border-b border-white/10 bg-chrome text-on-chrome">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="shrink-0 whitespace-nowrap font-display text-lg tracking-tight">
          UmaChad Maker
        </Link>
        <nav className="flex items-center gap-3 text-sm text-on-chrome/80 sm:gap-4">
          <Link href="/" className="hover:text-on-chrome">Scenarios</Link>
          <Link href="/box" className="hover:text-on-chrome">Card box</Link>
          <Link href="/about" className="hover:text-on-chrome">About</Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
