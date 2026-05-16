"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

const STORAGE_KEY = "tr-player-name";

export function NameForm() {
  const router = useRouter();
  const [name, setName] = useState("");

  useEffect(() => {
    const saved = getStoredPlayerName();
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
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-4">
      <div>
        <label className="text-sm font-medium text-zinc-300" htmlFor="name">
          Name
        </label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          placeholder="Marina Bay Coder"
          className="mt-2 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-zinc-400"
          autoComplete="nickname"
        />
      </div>
      <button
        type="submit"
        disabled={!name.trim()}
        className="rounded-md bg-zinc-100 px-4 py-2.5 font-medium text-zinc-950 transition hover:bg-white disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-500"
      >
        Start race
      </button>
    </form>
  );
}

export function getStoredPlayerName(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(STORAGE_KEY);
}
