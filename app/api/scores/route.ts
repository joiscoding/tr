import { getPromptById } from "@/lib/prompts";
import { getTopScores, insertScore } from "@/lib/db";
import {
  RACE_DURATION_MS,
  computeRaceStats,
  isStatsPlausible,
} from "@/lib/scoring";
import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const submitSchema = z.object({
  name: z.string().trim().min(1).max(20),
  promptId: z.string().min(1),
  typedText: z.string().max(10_000),
  durationMs: z.number().int().min(28_000).max(32_000),
});

export function GET() {
  const scores = getTopScores(20);
  return NextResponse.json({ scores });
}

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = submitSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid submission", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { name, promptId, typedText, durationMs } = parsed.data;
    const prompt = getPromptById(promptId);

    if (!prompt) {
      return NextResponse.json({ error: "Unknown prompt" }, { status: 400 });
    }

    if (typedText.length > prompt.text.length) {
      return NextResponse.json(
        { error: "Typed text exceeds prompt length" },
        { status: 400 },
      );
    }

    const stats = computeRaceStats(prompt.text, typedText, RACE_DURATION_MS);

    if (!isStatsPlausible(stats)) {
      return NextResponse.json({ error: "Invalid stats" }, { status: 400 });
    }

    if (Math.abs(durationMs - RACE_DURATION_MS) > 2_000) {
      return NextResponse.json(
        { error: "Invalid race duration" },
        { status: 400 },
      );
    }

    const score = insertScore({
      name,
      wpm: stats.wpm,
      accuracy: stats.accuracy,
      promptId,
    });

    return NextResponse.json({ score, stats });
  } catch (error) {
    console.error("Score submission failed:", error);
    return NextResponse.json(
      { error: "Failed to save score" },
      { status: 500 },
    );
  }
}
