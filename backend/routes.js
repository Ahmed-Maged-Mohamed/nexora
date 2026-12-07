// Nexora REST API. Every rule about who may see or change what lives here, on the server.
const { db, transaction, hasDemoAccounts, toUser, toProblem, toSubmission } = require('./db');
const { hashPassword, verifyPassword, DUMMY_HASH, newToken, sha256, newId } = require('./security');

const SESSION_DAYS = 7;
const CATEGORIES = ['Networking', 'AI & Machine Learning', 'Cybersecurity', 'Cloud & DevOps', 'Hardware & IoT', 'Telecom / 5G', 'Energy & Sustainability', 'Software Engineering', 'Data & Analytics', 'Other'];
const SPONSOR_TYPES = ['Internship', 'Scholarship', 'Cash prize', 'Research funding', 'Mentorship', 'Full-time offer'];
const SUB_STATUSES = ['pending', 'shortlisted', 'accepted', 'declined'];

// ------------------------------------------------------------------ errors & validation
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const bad = (msg) => new HttpError(400, msg);

function text(body, key, label, { max, required = false } = {}) {
  const v = typeof body[key] === 'string' ? body[key].trim() : '';
  if (required && !v) throw bad(`${label} is required.`);
  if (v.length > max) throw bad(`${label} is too long (max ${max} characters).`);
  return v;
}
function oneOf(body, key, label, list) {
  if (!list.includes(body[key])) throw bad(`Please choose a valid ${label}.`);
  return body[key];
}
function url(body, key, label, max = 300) {
  const v = text(body, key, label, { max });
  if (v && !/^https?:\/\/[^\s]+$/i.test(v)) throw bad(`${label} must start with http:// or https://`);
  return v;
}
const localToday = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
function date(body, key, label, { notPast = false } = {}) {
  const v = body[key];
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || isNaN(new Date(v + 'T00:00:00Z'))) throw bad(`${label} must be a valid date.`);
  if (notPast && v < localToday()) throw bad(`${label} cannot be in the past.`);
  return v;
}
function tags(body) {
  const list = Array.isArray(body.tags) ? body.tags : [];
  return list.filter((t) => typeof t === 'string').map((t) => t.trim().slice(0, 30)).filter(Boolean).slice(0, 8);
}

// ------------------------------------------------------------------ sessions
function createSession(res, userId) {
  const token = newToken();
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000);
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(sha256(token), userId, expires.toISOString());
  res.setCookie('nexora_sid', token, { maxAge: SESSION_DAYS * 86400 });
}

function currentUser(req) {
  const token = req.cookies.nexora_sid;
  if (!token) return null;
  const row = db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
                          WHERE s.token_hash = ? AND s.expires_at > ?`).get(sha256(token), new Date().toISOString());
  return row || null;
}

const cleanupSessions = () => db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(new Date().toISOString());

function requireUser(req, role) {
  if (!req.user) throw new HttpError(401, 'Please sign in first.');
  if (role && req.user.role !== role) throw new HttpError(403, `Only ${role} accounts can do this.`);
  return req.user;
}

function ownedProblem(req, id) {
  const p = db.prepare('SELECT * FROM problems WHERE id = ?').get(id);
  if (!p) throw new HttpError(404, 'Problem not found.');
  if (p.company_id !== req.user.id) throw new HttpError(403, 'This problem belongs to another company.');
  return p;
}

function problemFields(body, { isNew }) {
  return {
    title: text(body, 'title', 'Title', { max: 120, required: true }),
    category: oneOf(body, 'category', 'field', CATEGORIES),
    summary: text(body, 'summary', 'Summary', { max: 400, required: true }),
    description: text(body, 'description', 'Description', { max: 8000, required: true }),
    requirements: text(body, 'requirements', 'Requirements', { max: 4000 }),
    sponsorType: oneOf(body, 'sponsorType', 'sponsorship type', SPONSOR_TYPES),
    reward: text(body, 'reward', 'Sponsorship details', { max: 200, required: true }),
    deadline: date(body, 'deadline', 'Deadline', { notPast: isNew }),
    tags: tags(body),
  };
}

// ------------------------------------------------------------------ handlers
const routes = [];
const route = (method, pattern, handler) => routes.push({ method, pattern, handler });

// Everything the signed-in user (or a visitor) is allowed to see, in one call.
route('GET', '/api/state', (req) => {
  const me = req.user;
  const users = new Map();
  for (const r of db.prepare("SELECT * FROM users WHERE role = 'company'").all()) users.set(r.id, toUser(r));
  if (me) users.set(me.id, toUser(me, { withEmail: true }));

  let submissions = [];
  if (me?.role === 'student') {
    submissions = db.prepare('SELECT * FROM submissions WHERE student_id = ?').all(me.id);
  } else if (me?.role === 'company') {
    submissions = db.prepare(`SELECT s.* FROM submissions s JOIN problems p ON p.id = s.problem_id WHERE p.company_id = ?`).all(me.id);
    // Companies can see (and contact) students who applied to their problems.
    for (const r of db.prepare(`SELECT DISTINCT u.* FROM users u JOIN submissions s ON s.student_id = u.id
                                JOIN problems p ON p.id = s.problem_id WHERE p.company_id = ?`).all(me.id)) {
      users.set(r.id, toUser(r, { withEmail: true }));
    }
  }

  const counts = {};
  for (const r of db.prepare('SELECT problem_id, COUNT(*) AS n FROM submissions GROUP BY problem_id').all()) counts[r.problem_id] = r.n;

  return {
    me: me ? toUser(me, { withEmail: true }) : null,
    users: [...users.values()],
    problems: db.prepare('SELECT * FROM problems ORDER BY created_at DESC').all().map(toProblem),
    submissions: submissions.map(toSubmission),
    counts,
    demo: hasDemoAccounts(),
  };
});

route('POST', '/api/auth/signup', (req, res) => {
  const b = req.body;
  const role = oneOf(b, 'role', 'account type', ['company', 'student']);
  const email = text(b, 'email', 'Email', { max: 200, required: true }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw bad('Please enter a valid email address.');
  const password = typeof b.password === 'string' ? b.password : '';
  if (password.length < 8) throw bad('Password must be at least 8 characters.');
  if (password.length > 200) throw bad('Password is too long.');

  const u = {
    id: newId(), role, email, name: text(b, 'name', role === 'company' ? 'Company name' : 'Full name', { max: 100, required: true }),
    industry: '', website: '', about: '', university: '', major: '', gradYear: '',
  };
  if (role === 'company') {
    u.industry = text(b, 'industry', 'Industry', { max: 100 });
    u.website = url(b, 'website', 'Website', 200);
    u.about = text(b, 'about', 'About', { max: 800 });
  } else {
    u.university = text(b, 'university', 'University', { max: 150, required: true });
    u.major = text(b, 'major', 'Major', { max: 100 });
    u.gradYear = text(b, 'gradYear', 'Graduation year', { max: 4 });
    if (u.gradYear && !/^\d{4}$/.test(u.gradYear)) throw bad('Graduation year must be a 4-digit year.');
  }
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) throw new HttpError(409, 'An account with this email already exists.');

  db.prepare(`INSERT INTO users (id, role, email, password_hash, name, industry, website, about, university, major, grad_year, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(u.id, role, email, hashPassword(password), u.name, u.industry, u.website, u.about, u.university, u.major, u.gradYear, new Date().toISOString());
  createSession(res, u.id);
  return { status: 201, body: { user: toUser(db.prepare('SELECT * FROM users WHERE id = ?').get(u.id), { withEmail: true }) } };
});

route('POST', '/api/auth/login', (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  const ok = verifyPassword(password, row ? row.password_hash : DUMMY_HASH) && !!row;
  if (!ok) throw new HttpError(401, 'Wrong email or password.');
  if (req.body.role && req.body.role !== row.role) throw new HttpError(400, `This account is a ${row.role} account — switch the tab above.`);
  createSession(res, row.id);
  return { user: toUser(row, { withEmail: true }) };
});

route('POST', '/api/auth/logout', (req, res) => {
  if (req.cookies.nexora_sid) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(req.cookies.nexora_sid));
  res.setCookie('nexora_sid', '', { maxAge: 0 });
  return { ok: true };
});

// ---- problems (companies)
route('POST', '/api/problems', (req) => {
  const me = requireUser(req, 'company');
  const f = problemFields(req.body, { isNew: true });
  const id = newId();
  db.prepare(`INSERT INTO problems (id, company_id, title, category, summary, description, requirements, sponsor_type, reward, deadline, tags, status, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?)`)
    .run(id, me.id, f.title, f.category, f.summary, f.description, f.requirements, f.sponsorType, f.reward, f.deadline, JSON.stringify(f.tags), new Date().toISOString());
  return { status: 201, body: { id } };
});

route('PUT', '/api/problems/:id', (req) => {
  requireUser(req, 'company');
  const p = ownedProblem(req, req.params.id);
  const f = problemFields(req.body, { isNew: false });
  db.prepare(`UPDATE problems SET title = ?, category = ?, summary = ?, description = ?, requirements = ?, sponsor_type = ?, reward = ?, deadline = ?, tags = ?
              WHERE id = ?`)
    .run(f.title, f.category, f.summary, f.description, f.requirements, f.sponsorType, f.reward, f.deadline, JSON.stringify(f.tags), p.id);
  return { id: p.id };
});

route('PATCH', '/api/problems/:id/status', (req) => {
  requireUser(req, 'company');
  const p = ownedProblem(req, req.params.id);
  const status = oneOf(req.body, 'status', 'status', ['open', 'closed']);
  db.prepare('UPDATE problems SET status = ? WHERE id = ?').run(status, p.id);
  return { id: p.id, status };
});

route('DELETE', '/api/problems/:id', (req) => {
  requireUser(req, 'company');
  const p = ownedProblem(req, req.params.id);
  db.prepare('DELETE FROM problems WHERE id = ?').run(p.id); // submissions are removed by ON DELETE CASCADE
  return { ok: true };
});

// ---- submissions
route('POST', '/api/problems/:id/submissions', (req) => {
  const me = requireUser(req, 'student');
  const p = db.prepare('SELECT * FROM problems WHERE id = ?').get(req.params.id);
  if (!p) throw new HttpError(404, 'Problem not found.');
  if (p.status !== 'open' || p.deadline < localToday()) throw new HttpError(409, 'This problem is closed for new submissions.');
  const b = req.body;
  const f = {
    title: text(b, 'title', 'Solution title', { max: 120, required: true }),
    summary: text(b, 'summary', 'Summary', { max: 600, required: true }),
    approach: text(b, 'approach', 'Approach', { max: 10000, required: true }),
    link: url(b, 'link', 'Link'),
    team: text(b, 'team', 'Team members', { max: 200 }),
    message: text(b, 'message', 'Message', { max: 1500 }),
  };
  const id = newId();
  const now = new Date().toISOString();
  return transaction(() => {
    if (db.prepare('SELECT 1 FROM submissions WHERE problem_id = ? AND student_id = ?').get(p.id, me.id)) {
      throw new HttpError(409, 'You have already submitted a solution to this problem.');
    }
    db.prepare(`INSERT INTO submissions (id, problem_id, student_id, title, summary, approach, link, team, message, status, feedback, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', '', ?, ?)`)
      .run(id, p.id, me.id, f.title, f.summary, f.approach, f.link, f.team, f.message, now, now);
    return { status: 201, body: { id } };
  });
});

route('DELETE', '/api/submissions/:id', (req) => {
  const me = requireUser(req, 'student');
  const s = db.prepare('SELECT * FROM submissions WHERE id = ? AND student_id = ?').get(req.params.id, me.id);
  if (!s) throw new HttpError(404, 'Submission not found.');
  if (s.status !== 'pending') throw new HttpError(409, 'Only submissions still under review can be withdrawn.');
  db.prepare('DELETE FROM submissions WHERE id = ?').run(s.id);
  return { ok: true };
});

route('PATCH', '/api/submissions/:id/review', (req) => {
  const me = requireUser(req, 'company');
  const s = db.prepare(`SELECT s.id FROM submissions s JOIN problems p ON p.id = s.problem_id
                        WHERE s.id = ? AND p.company_id = ?`).get(req.params.id, me.id);
  if (!s) throw new HttpError(404, 'Submission not found.');
  const status = oneOf(req.body, 'status', 'status', SUB_STATUSES);
  const feedback = text(req.body, 'feedback', 'Feedback', { max: 1500 });
  db.prepare('UPDATE submissions SET status = ?, feedback = ?, updated_at = ? WHERE id = ?').run(status, feedback, new Date().toISOString(), s.id);
  return { id: s.id, status };
});

// ------------------------------------------------------------------ matching
function match(method, pathname) {
  for (const r of routes) {
    if (r.method !== method) continue;
    const want = r.pattern.split('/');
    const got = pathname.split('/');
    if (want.length !== got.length) continue;
    const params = {};
    let ok = true;
    for (let i = 0; i < want.length; i++) {
      if (want[i].startsWith(':')) { try { params[want[i].slice(1)] = decodeURIComponent(got[i]); } catch { ok = false; break; } }
      else if (want[i] !== got[i]) { ok = false; break; }
    }
    if (ok) return { handler: r.handler, params };
  }
  return null;
}
const pathExists = (pathname) => routes.some((r) => match(r.method, pathname));

module.exports = { match, pathExists, currentUser, cleanupSessions, HttpError };
