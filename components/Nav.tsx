import Link from "next/link";
import Image from "next/image";

export function Nav() {
  return (
    <header className="border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur">
      <nav className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold tracking-tight text-zinc-50"
          aria-label="Merlion Typing Race home"
        >
          <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-red-500 p-1.5">
            <Image
              src="/merlion.svg"
              alt=""
              width={36}
              height={36}
              className="h-full w-full object-contain brightness-0 invert"
              priority
            />
          </span>
        </Link>
        <div className="flex gap-4 text-sm">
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
