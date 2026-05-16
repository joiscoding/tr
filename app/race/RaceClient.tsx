"use client";

import {
  RACE_DURATION_MS,
  computeRaceStats,
  formatCountdown,
  formatRaceDurationLabel,
} from "@/lib/scoring";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type Prompt = { id: string; theme: string; text: string };

type RacePhase = "loading" | "setup" | "countdown" | "ready" | "racing" | "finished";

const STORAGE_KEY = "tr-player-name";

function getStoredPlayerName(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(STORAGE_KEY);
}

export function RaceClient() {
  const router = useRouter();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const startTimeRef = useRef<number | null>(null);
  const endRaceRef = useRef<(() => void) | null>(null);

  const [playerName, setPlayerName] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [phase, setPhase] = useState<RacePhase>("loading");
  const [typedText, setTypedText] = useState("");
  const [remainingMs, setRemainingMs] = useState(RACE_DURATION_MS);
  const [countdownSeconds, setCountdownSeconds] = useState(3);
  const [liveWpm, setLiveWpm] = useState(0);
  const [finalStats, setFinalStats] = useState<ReturnType<typeof computeRaceStats> | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const loadPrompt = useCallback(async () => {
    setLoadError(null);
    setPhase("loading");
    try {
      const res = await fetch("/api/prompt", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load prompt");
      const data = (await res.json()) as {
        prompt: Prompt;
        prompts: Prompt[];
      };
      setPrompt(data.prompt);
      setPrompts(data.prompts);
      setTypedText("");
      setRemainingMs(RACE_DURATION_MS);
      setLiveWpm(0);
      setFinalStats(null);
      setSubmitError(null);
      setSubmitted(false);
      startTimeRef.current = null;
      setCountdownSeconds(3);
      setPhase("setup");
    } catch {
      setLoadError("Could not load a prompt. Try again.");
      setPhase("ready");
    }
  }, []);

  useEffect(() => {
    const name = getStoredPlayerName();
    setHydrated(true);
    if (!name) {
      router.replace("/");
      return;
    }
    setPlayerName(name);

    const loadTimer = window.setTimeout(() => {
      void loadPrompt();
    }, 0);
    return () => window.clearTimeout(loadTimer);
  }, [loadPrompt, router]);

  const finishRace = useCallback(async () => {
    if (!prompt || phase === "finished") return;

    setPhase("finished");
    const stats = computeRaceStats(prompt.text, typedText, RACE_DURATION_MS);
    setFinalStats(stats);
    setLiveWpm(stats.wpm);
    setRemainingMs(0);

    if (!playerName || submitting || submitted) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: playerName,
          promptId: prompt.id,
          typedText,
          durationMs: RACE_DURATION_MS,
        }),
      });

      if (!res.ok) {
        let message = "Failed to submit score";
        try {
          const data = (await res.json()) as { error?: string };
          message = data.error ?? message;
        } catch {
          // Non-JSON error body — keep default message.
        }
        throw new Error(message);
      }

      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Failed to submit score",
      );
    } finally {
      setSubmitting(false);
    }
  }, [phase, playerName, prompt, submitted, submitting, typedText]);

  useEffect(() => {
    endRaceRef.current = () => {
      void finishRace();
    };
  }, [finishRace]);

  useEffect(() => {
    if (phase !== "racing" || !prompt) return;

    const tick = window.setInterval(() => {
      const start = startTimeRef.current;
      if (!start) return;

      const elapsed = Date.now() - start;
      const remaining = Math.max(0, RACE_DURATION_MS - elapsed);
      setRemainingMs(remaining);

      const stats = computeRaceStats(prompt.text, typedText, Math.max(elapsed, 1));
      setLiveWpm(stats.wpm);

      if (remaining <= 0) {
        endRaceRef.current?.();
      }
    }, 200);

    return () => window.clearInterval(tick);
  }, [phase, prompt, typedText]);

  useEffect(() => {
    if (phase !== "countdown") return;

    const startedAt = Date.now();
    const tick = window.setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);
      const nextSeconds = Math.max(0, 3 - elapsedSeconds);
      setCountdownSeconds(nextSeconds);

      if (nextSeconds === 0) {
        window.clearInterval(tick);
        setPhase("ready");
        window.setTimeout(() => inputRef.current?.focus(), 0);
      }
    }, 100);

    return () => window.clearInterval(tick);
  }, [phase]);

  function beginCountdown() {
    if (!prompt || phase === "racing") return;
    setTypedText("");
    setRemainingMs(RACE_DURATION_MS);
    setLiveWpm(0);
    setFinalStats(null);
    setSubmitError(null);
    setSubmitted(false);
    startTimeRef.current = null;
    setCountdownSeconds(3);
    setPhase("countdown");
  }

  function startRace() {
    if (!prompt || phase !== "ready") return;
    startTimeRef.current = Date.now();
    setPhase("racing");
    setRemainingMs(RACE_DURATION_MS);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }

  function onTypedChange(value: string) {
    if (phase === "ready") {
      startRace();
    }
    if (phase !== "racing" && phase !== "ready") return;
    if (!prompt) return;

    const maxLen = prompt.text.length;
    setTypedText(value.slice(0, maxLen));
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (phase === "ready") {
      if (event.key.length === 1 || event.key === "Backspace") {
        startRace();
      }
    }
    if (phase !== "racing") return;
    if (event.key === "Tab") event.preventDefault();
  }

  function selectPrompt(nextPrompt: Prompt) {
    if (phase === "racing") return;

    setPrompt(nextPrompt);
    setTypedText("");
    setRemainingMs(RACE_DURATION_MS);
    setLiveWpm(0);
    setFinalStats(null);
    setSubmitError(null);
    setSubmitted(false);
    startTimeRef.current = null;
    setCountdownSeconds(3);
    setPhase("setup");
  }

  function changeName() {
    sessionStorage.removeItem(STORAGE_KEY);
    router.push("/");
  }

  if (!hydrated) {
    return <p className="text-zinc-400">Loading...</p>;
  }

  if (!playerName) {
    return (
      <p className="text-zinc-400">Redirecting to enter your name...</p>
    );
  }

  const hudCountdown =
    phase === "racing" || phase === "finished"
      ? formatCountdown(remainingMs)
      : formatCountdown(RACE_DURATION_MS);

  const hudWpm =
    phase === "finished" && finalStats ? finalStats.wpm : liveWpm;

  return (
    <div className="w-full max-w-3xl">
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <p className="text-zinc-500">
          Racing as <span className="text-zinc-300">{playerName}</span>
        </p>
        <button
          type="button"
          onClick={changeName}
          className="rounded-full border border-zinc-700 px-3 py-1 text-xs font-medium text-zinc-300 transition hover:border-red-500/70 hover:text-red-100"
        >
          Change name
        </button>
      </div>

      <div className="mb-6 flex items-end justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 px-5 py-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-zinc-500">Time</p>
          <p className="font-mono text-3xl font-semibold tabular-nums text-zinc-50">{hudCountdown}</p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-widest text-zinc-500">WPM</p>
          <p className="font-mono text-3xl font-semibold tabular-nums text-red-400">{hudWpm}</p>
        </div>
      </div>

      {loadError ? (
        <div className="mb-4 rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {loadError}
          <button
            type="button"
            onClick={() => void loadPrompt()}
            className="ml-3 underline"
          >
            Retry
          </button>
        </div>
      ) : null}

      {phase === "loading" ? (
        <p className="text-zinc-400">Loading prompt...</p>
      ) : null}

      {prompt && phase !== "loading" ? (
        <>
          {phase === "countdown" ? (
            <div className="mb-4 rounded-xl border border-red-900/60 bg-red-950/30 px-5 py-4 text-center shadow-[0_0_30px_rgba(239,68,68,0.12)]">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-300">
                Get ready
              </p>
              <p className="mt-1 font-mono text-5xl font-bold tabular-nums text-red-50">
                {countdownSeconds === 0 ? "Go" : countdownSeconds}
              </p>
            </div>
          ) : null}

          <div
            className="mb-4 rounded-xl border border-zinc-800 bg-zinc-950 p-5 font-mono text-lg leading-relaxed break-words"
            onClick={() => inputRef.current?.focus()}
          >
            {prompt.text.split("").map((char, index) => {
              const typed = typedText[index];
              const isCurrent = index === typedText.length;
              let className = "text-zinc-600";
              if (index < typedText.length) {
                className =
                  typed === char
                    ? "text-red-400"
                    : "bg-amber-500/30 text-amber-200";
              }
              return (
                <span
                  key={index}
                  className={
                    className +
                    (isCurrent && phase === "racing"
                      ? " border-b-2 border-red-400"
                      : "")
                  }
                >
                  {char}
                </span>
              );
            })}
          </div>

          {prompts.length > 0 ? (
            <div className="mb-4 rounded-xl border border-zinc-800 bg-zinc-950/70 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-300">
                  Choose the prompt style
                </p>
                {phase === "racing" || phase === "countdown" ? (
                  <p className="text-xs text-zinc-500">
                    Finish this race to switch
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {prompts.map((option) => {
                  const isSelected = option.id === prompt.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => selectPrompt(option)}
                      disabled={phase === "racing" || phase === "countdown"}
                      className={
                        "rounded-full border px-3 py-1.5 text-sm font-medium transition " +
                        (isSelected
                          ? "border-red-400 bg-red-500 text-white shadow-[0_0_18px_rgba(239,68,68,0.25)]"
                          : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-red-500/70 hover:text-red-100") +
                        (phase === "racing" || phase === "countdown"
                          ? " cursor-not-allowed opacity-50"
                          : "")
                      }
                    >
                      {option.theme}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {phase === "setup" ? (
            <button
              type="button"
              onClick={beginCountdown}
              className="mb-4 w-full rounded-lg bg-red-500 px-4 py-3 font-medium text-zinc-950 transition hover:bg-red-400"
            >
              Start
            </button>
          ) : null}

          <textarea
            ref={inputRef}
            value={typedText}
            onChange={(e) => onTypedChange(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={phase === "finished" || phase === "countdown" || phase === "setup"}
            readOnly={phase === "finished" || phase === "countdown" || phase === "setup"}
            className="sr-only"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
          />

          {phase === "countdown" ? (
            <p className="text-sm text-zinc-500">
              Typing unlocks when the countdown finishes.
            </p>
          ) : null}

          {phase === "setup" ? (
            <p className="text-sm text-zinc-500">
              Pick a prompt style, then start the countdown when you are ready.
            </p>
          ) : null}

          {phase === "ready" ? (
            <p className="text-sm text-zinc-500">
              Go! Start typing to begin the {formatRaceDurationLabel()} race
              timer.
            </p>
          ) : null}
        </>
      ) : null}

      {phase === "finished" && finalStats ? (
        <div className="mt-6 rounded-xl border border-red-900/40 bg-red-950/20 p-5">
          <h2 className="text-xl font-semibold text-zinc-50">Time is up</h2>
          <p className="mt-2 text-zinc-300">
            {finalStats.wpm} WPM · {Math.round(finalStats.accuracy * 100)}%
            accuracy · {finalStats.correctChars} correct chars
          </p>
          {submitting ? (
            <p className="mt-2 text-sm text-zinc-500">Saving score...</p>
          ) : null}
          {submitted ? (
            <p className="mt-2 text-sm text-red-400">
              Score saved to leaderboard.
            </p>
          ) : null}
          {submitError ? (
            <p className="mt-2 text-sm text-red-400">{submitError}</p>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/leaderboard"
              className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-red-400"
            >
              View leaderboard
            </Link>
            <button
              type="button"
              onClick={() => void loadPrompt()}
              className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-900"
            >
              Race again
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
