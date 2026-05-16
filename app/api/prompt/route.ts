import { PROMPTS, getRandomPrompt } from "@/lib/prompts";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  const prompt = getRandomPrompt();
  return NextResponse.json({ prompt, prompts: PROMPTS });
}
