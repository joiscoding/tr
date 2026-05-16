import { NameForm } from "@/components/NameForm";
import { Nav } from "@/components/Nav";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Nav />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center px-4 py-16 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-red-400/90">
          AI · Cursor · Singapore
        </p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight text-zinc-50 sm:text-5xl">
          Thirty seconds. One prompt. Climb the leaderboard.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-zinc-400">
          Enter your name, race for 30 seconds on a tech-themed passage, and see how your WPM stacks up.
        </p>
        <NameForm />
        <Link
          href="/leaderboard"
          className="mt-6 text-sm text-zinc-500 underline-offset-4 hover:text-zinc-300 hover:underline"
        >
          View leaderboard
        </Link>
      </main>
    </>
  );
}
