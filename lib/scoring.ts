export const RACE_DURATION_MS = 30_000;

export function formatRaceDurationLabel(): string {
  const seconds = RACE_DURATION_MS / 1000;
  return `${seconds} second${seconds === 1 ? "" : "s"}`;
}

export type RaceStats = {
  correctChars: number;
  typedChars: number;
  wpm: number;
  accuracy: number;
};

export function computeRaceStats(
  promptText: string,
  typedText: string,
  durationMs: number,
): RaceStats {
  const typedChars = typedText.length;
  let correctChars = 0;

  for (let i = 0; i < typedChars; i++) {
    if (typedText[i] === promptText[i]) {
      correctChars++;
    }
  }

  const durationMinutes = durationMs / 60_000;
  const wpm =
    durationMinutes > 0 ? Math.round((correctChars / 5) / durationMinutes) : 0;
  const accuracy =
    typedChars > 0 ? Math.round((correctChars / typedChars) * 1000) / 1000 : 0;

  return { correctChars, typedChars, wpm, accuracy };
}

export function isStatsPlausible(stats: RaceStats): boolean {
  return (
    stats.wpm >= 0 &&
    stats.wpm <= 250 &&
    stats.accuracy >= 0 &&
    stats.accuracy <= 1 &&
    stats.typedChars >= 0 &&
    stats.correctChars >= 0 &&
    stats.correctChars <= stats.typedChars
  );
}

export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
