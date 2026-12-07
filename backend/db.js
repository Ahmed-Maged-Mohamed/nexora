// Opens the SQLite database, applies the schema and (on first run) loads demo data.
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { hashPassword } = require('./security');

const ROOT = path.join(__dirname, '..');
const DB_PATH = process.env.DB_PATH || path.join(ROOT, 'database', 'nexora.db');
const SEED_DEMO = process.env.SEED_DEMO !== 'false';

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
db.exec(fs.readFileSync(path.join(ROOT, 'database', 'schema.sql'), 'utf8'));

function transaction(fn) {
  db.exec('BEGIN');
  try { const r = fn(); db.exec('COMMIT'); return r; }
  catch (e) { db.exec('ROLLBACK'); throw e; }
}

function seedIfEmpty() {
  if (!SEED_DEMO) return;
  if (db.prepare('SELECT COUNT(*) AS n FROM users').get().n > 0) return;
  const seed = require(path.join(ROOT, 'database', 'seed.js'));
  const pw = hashPassword(seed.DEMO_PASSWORD);
  transaction(() => {
    const u = db.prepare(`INSERT INTO users (id, role, email, password_hash, name, industry, website, about, university, major, grad_year, created_at)
                          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    for (const x of seed.users) u.run(x.id, x.role, x.email, pw, x.name, x.industry || '', x.website || '', x.about || '', x.university || '', x.major || '', x.gradYear || '', x.createdAt);
    const p = db.prepare(`INSERT INTO problems (id, company_id, title, category, summary, description, requirements, sponsor_type, reward, deadline, tags, status, created_at)
                          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    for (const x of seed.problems) p.run(x.id, x.companyId, x.title, x.category, x.summary, x.description, x.requirements, x.sponsorType, x.reward, x.deadline, JSON.stringify(x.tags), x.status, x.createdAt);
    const s = db.prepare(`INSERT INTO submissions (id, problem_id, student_id, title, summary, approach, link, team, message, status, feedback, created_at, updated_at)
                          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    for (const x of seed.submissions) s.run(x.id, x.problemId, x.studentId, x.title, x.summary, x.approach, x.link, x.team, x.message, x.status, x.feedback, x.createdAt, x.updatedAt);
  });
  console.log('Loaded demo data (password for demo accounts: demo1234).');
}
seedIfEmpty();

const hasDemoAccounts = () => SEED_DEMO && !!db.prepare("SELECT 1 FROM users WHERE email = 'student@demo.com'").get();

// ---- row → JSON shapes used by the frontend
const toUser = (r, { withEmail = false } = {}) => ({
  id: r.id, role: r.role, name: r.name,
  ...(withEmail ? { email: r.email } : {}),
  industry: r.industry, website: r.website, about: r.about,
  university: r.university, major: r.major, gradYear: r.grad_year,
  createdAt: r.created_at,
});
const toProblem = (r) => ({
  id: r.id, companyId: r.company_id, title: r.title, category: r.category, summary: r.summary,
  description: r.description, requirements: r.requirements, sponsorType: r.sponsor_type, reward: r.reward,
  deadline: r.deadline, tags: JSON.parse(r.tags || '[]'), status: r.status, createdAt: r.created_at,
});
const toSubmission = (r) => ({
  id: r.id, problemId: r.problem_id, studentId: r.student_id, title: r.title, summary: r.summary,
  approach: r.approach, link: r.link, team: r.team, message: r.message, status: r.status,
  feedback: r.feedback, createdAt: r.created_at, updatedAt: r.updated_at,
});

module.exports = { db, DB_PATH, transaction, hasDemoAccounts, toUser, toProblem, toSubmission };
