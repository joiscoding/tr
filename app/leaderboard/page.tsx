import { Nav } from "@/components/Nav";
import { getTopScores } from "@/lib/db";
import Link from "next/link";

export const dynamic = "force-dynamic";

function formatAccuracy(value: number) {
  return `${Math.round(value * 100)}%`;
}

function formatWhen(iso: string) {
  const normalized = iso.includes("T") ? iso : iso.replace(" ", "T") + "Z";
  return new Date(normalized).toLocaleString();
}

export default function LeaderboardPage() {
  const scores = getTopScores(20);

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12">
<div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-zinc-50">Leaderboard</h1>
            <p className="mt-2 text-zinc-400">Top 20 scores by WPM</p>
          </div>
          <Link
            href="/"
            className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-red-400"
          >
            Race again
          </Link>
        </div>

        {scores.length === 0 ? (
          <p className="rounded-xl border border-zinc-800 bg-zinc-900/50 px-6 py-10 text-center text-zinc-400">
            No scores yet. Be the first to race.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-zinc-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-900/80 text-xs uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">WPM</th>
                  <th className="px-4 py-3">Accuracy</th>
                  <th className="px-4 py-3">When</th>
                </tr>
              </thead>
              <tbody>
                {scores.map((row, index) => (
                  <tr key={row.id} className="border-t border-zinc-800/80 bg-zinc-950/40">
                    <td className="px-4 py-3 font-mono text-zinc-500">{index + 1}</td>
                    <td className="px-4 py-3 font-medium text-zinc-100">{row.name}</td>
                    <td className="px-4 py-3 font-mono text-red-400">{row.wpm}</td>
                    <td className="px-4 py-3 text-zinc-300">{formatAccuracy(row.accuracy)}</td>
                    <td className="px-4 py-3 text-zinc-500">{formatWhen(row.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
