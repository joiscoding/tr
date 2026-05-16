"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

const STORAGE_KEY = "tr-player-name";

export function NameForm() {
  const router = useRouter();
  const [name, setName] = useState("");

  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) setName(saved);
  }, []);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    sessionStorage.setItem(STORAGE_KEY, trimmed.slice(0, 20));
    router.push("/race");
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex w-full max-w-md flex-col gap-4">
      <label className="text-sm text-zinc-400" htmlFor="name">
        Your name
      </label>
      <input
        id="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={20}
        placeholder="e.g. Marina Bay Coder"
        className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-zinc-50 outline-none ring-red-500/0 transition focus:ring-2 focus:ring-red-500/60"
        autoComplete="nickname"
      />
      <button
        type="submit"
        disabled={!name.trim()}
        className="rounded-lg bg-red-500 px-4 py-3 font-medium text-zinc-950 transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Start 30s race
      </button>
    </form>
  );
}

export function getStoredPlayerName(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(STORAGE_KEY);
}
