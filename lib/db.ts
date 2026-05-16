import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

export type ScoreRow = {
  id: number;
  name: string;
  wpm: number;
  accuracy: number;
  prompt_id: string;
  created_at: string;
};

let db: Database.Database | null = null;

function initDb(): Database.Database {
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const instance = new Database(path.join(dataDir, "leaderboard.db"));
  instance.pragma("journal_mode = WAL");
  instance.exec(`
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      wpm INTEGER NOT NULL,
      accuracy REAL NOT NULL,
      prompt_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_scores_wpm ON scores(wpm DESC);
  `);
  return instance;
}

export function getDb(): Database.Database {
  if (!db) {
    db = initDb();
  }
  return db;
}

export function insertScore(input: {
  name: string;
  wpm: number;
  accuracy: number;
  promptId: string;
}): ScoreRow {
  const database = getDb();
  const result = database
    .prepare(
      `INSERT INTO scores (name, wpm, accuracy, prompt_id)
       VALUES (@name, @wpm, @accuracy, @promptId)`,
    )
    .run({
      name: input.name,
      wpm: input.wpm,
      accuracy: input.accuracy,
      promptId: input.promptId,
    });

  return database
    .prepare(
      `SELECT id, name, wpm, accuracy, prompt_id, created_at
       FROM scores WHERE id = ?`,
    )
    .get(result.lastInsertRowid) as ScoreRow;
}

export function getTopScores(limit = 20): ScoreRow[] {
  const database = getDb();
  return database
    .prepare(
      `SELECT id, name, wpm, accuracy, prompt_id, created_at
       FROM scores
       ORDER BY wpm DESC, accuracy DESC, created_at ASC
       LIMIT ?`,
    )
    .all(limit) as ScoreRow[];
}
