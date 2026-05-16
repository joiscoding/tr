import { NameForm } from "@/components/NameForm";
import { Nav } from "@/components/Nav";
import { formatRaceDurationLabel } from "@/lib/scoring";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Nav />
      <main className="mx-auto grid w-full max-w-5xl flex-1 gap-10 px-5 py-12 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-20">
        <section>
          <p className="glow-title max-w-3xl text-5xl font-black leading-none tracking-tight text-zinc-300 sm:text-6xl lg:text-7xl">
            I just vibe coded this 10min ago
          </p>
          <p className="mt-8 text-sm font-medium text-zinc-500">Typing race</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-zinc-100 sm:text-5xl">
            A quick typing test for the room.
          </h1>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-zinc-500">
            <span className="rounded-full border border-zinc-800 px-3 py-1">
              {formatRaceDurationLabel()}
            </span>
            <span className="rounded-full border border-zinc-800 px-3 py-1">
              WPM + accuracy
            </span>
            <span className="rounded-full border border-zinc-800 px-3 py-1">
              Local leaderboard
            </span>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/45 p-5 shadow-sm">
          <NameForm />
          <Link
            href="/leaderboard"
            className="mt-5 block text-center text-sm text-zinc-500 underline-offset-4 hover:text-zinc-300 hover:underline"
          >
            View leaderboard
          </Link>
        </section>
      </main>
    </>
  );
}
