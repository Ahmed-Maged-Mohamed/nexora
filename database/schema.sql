-- Nexora database schema (SQLite).
-- Applied automatically by the backend on start-up (backend/db.js).

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id             TEXT PRIMARY KEY,
  role           TEXT NOT NULL CHECK (role IN ('company', 'student')),
  email          TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash  TEXT NOT NULL,
  name           TEXT NOT NULL,
  -- company fields
  industry       TEXT NOT NULL DEFAULT '',
  website        TEXT NOT NULL DEFAULT '',
  about          TEXT NOT NULL DEFAULT '',
  -- student fields
  university     TEXT NOT NULL DEFAULT '',
  major          TEXT NOT NULL DEFAULT '',
  grad_year      TEXT NOT NULL DEFAULT '',
  created_at     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash  TEXT PRIMARY KEY,           -- SHA-256 of the cookie token; the raw token is never stored
  user_id     TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS problems (
  id            TEXT PRIMARY KEY,
  company_id    TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,
  summary       TEXT NOT NULL,
  description   TEXT NOT NULL,
  requirements  TEXT NOT NULL DEFAULT '',
  sponsor_type  TEXT NOT NULL,
  reward        TEXT NOT NULL,
  deadline      TEXT NOT NULL,             -- YYYY-MM-DD
  tags          TEXT NOT NULL DEFAULT '[]', -- JSON array
  status        TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS submissions (
  id          TEXT PRIMARY KEY,
  problem_id  TEXT NOT NULL REFERENCES problems (id) ON DELETE CASCADE,
  student_id  TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  summary     TEXT NOT NULL,
  approach    TEXT NOT NULL,
  link        TEXT NOT NULL DEFAULT '',
  team        TEXT NOT NULL DEFAULT '',
  message     TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'shortlisted', 'accepted', 'declined')),
  feedback    TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  UNIQUE (problem_id, student_id)          -- one solution per student per problem
);

CREATE INDEX IF NOT EXISTS idx_problems_company    ON problems (company_id);
CREATE INDEX IF NOT EXISTS idx_submissions_problem ON submissions (problem_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON submissions (student_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user       ON sessions (user_id);
