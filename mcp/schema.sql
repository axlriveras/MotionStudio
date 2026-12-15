CREATE TABLE IF NOT EXISTS jobs (
 id TEXT PRIMARY KEY,
 sha TEXT NOT NULL UNIQUE,
 state TEXT NOT NULL,
 run_id INTEGER,
 claimed_run_id INTEGER,
 result TEXT,
 created_at INTEGER NOT NULL
);
