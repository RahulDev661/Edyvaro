import Database from "better-sqlite3";
import { readFileSync } from "node:fs";

const db = new Database("./ayush.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS internships (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    domain TEXT NOT NULL,
    mode TEXT NOT NULL,
    location TEXT NOT NULL,
    skills TEXT NOT NULL,
    openings INTEGER NOT NULL CHECK (openings >= 0)
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    internship_id TEXT NOT NULL REFERENCES internships(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    portfolio TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (internship_id, email)
  )
`);

// Seed only when the table is empty
if (db.prepare("SELECT COUNT(*) AS n FROM internships").get().n === 0) {
  const { internships } = JSON.parse(readFileSync("./internships.json", "utf8"));
  const insert = db.prepare(`INSERT INTO internships
    VALUES (@id, @title, @domain, @mode, @location, @skills, @openings)`);
  db.transaction(() => {
    for (const job of internships) {
      insert.run({ ...job, skills: JSON.stringify(job.skills) });
    }
  })();
}

export default db;