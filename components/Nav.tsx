import Link from "next/link";
import Image from "next/image";

export function Nav() {
  return (
    <header className="border-b border-zinc-900 bg-zinc-950">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <Link
          href="/"
          className="flex items-center gap-3 text-sm font-semibold tracking-tight text-zinc-100"
          aria-label="Merlion Typing Race home"
        >
          <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md border border-zinc-800 bg-zinc-900 p-1.5">
            <Image
              src="/merlion.svg"
              alt=""
              width={36}
              height={36}
              className="h-full w-full object-contain brightness-0 invert"
              priority
            />
          </span>
          <span>Merlion Race</span>
        </Link>
        <div className="flex gap-5 text-sm">
          <Link href="/race" className="text-zinc-400 transition hover:text-zinc-50">
            Race
          </Link>
          <Link href="/leaderboard" className="text-zinc-400 transition hover:text-zinc-50">
            Leaderboard
          </Link>
        </div>
      </nav>
    </header>
  );
}
