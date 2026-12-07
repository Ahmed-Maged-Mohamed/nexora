/* Nexora — companies post problems, students propose solutions for sponsorship.
   Plain HTML/CSS/JS single-page app.
   Frontend only: all data comes from the backend REST API (see backend/). */

(() => {
  'use strict';

  // ------------------------------------------------------------------ helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = (name) => String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
  const fmtDate = (iso) => new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  const daysLeft = (iso) => Math.ceil((new Date(iso + 'T23:59:59') - new Date()) / 86400000);
  const isOpen = (p) => p.status === 'open' && daysLeft(p.deadline) >= 0;
  const nowIso = () => new Date().toISOString();

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 3000);
  }

  // Run an async action with a button disabled; show errors in `errEl` or a toast.
  async function busy(btn, fn, errEl) {
    if (btn) btn.disabled = true;
    if (errEl) errEl.textContent = '';
    try { await fn(); }
    catch (e) {
      console.error(e);
      const msg = e?.message || 'Something went wrong.';
      if (errEl && errEl.isConnected) errEl.textContent = msg; else toast(msg);
    } finally { if (btn && btn.isConnected) btn.disabled = false; }
  }

  const CATEGORIES = ['Networking', 'AI & Machine Learning', 'Cybersecurity', 'Cloud & DevOps', 'Hardware & IoT', 'Telecom / 5G', 'Energy & Sustainability', 'Software Engineering', 'Data & Analytics', 'Other'];
  const SPONSOR_TYPES = ['Internship', 'Scholarship', 'Cash prize', 'Research funding', 'Mentorship', 'Full-time offer'];
  const STATUS = {
    pending: { label: 'Under review', cls: 'warn' },
    shortlisted: { label: 'Shortlisted', cls: 'blue' },
    accepted: { label: 'Sponsored 🎉', cls: 'ok' },
    declined: { label: 'Not selected', cls: 'danger' },
  };

  // ------------------------------------------------------------------ app state (filled by the backend)
  const state = { me: null, users: [], problems: [], submissions: [], counts: {}, demo: false };
  const db = {
    users: () => state.users,
    problems: () => state.problems,
    submissions: () => state.submissions,
    user: (id) => state.users.find((u) => u.id === id),
    problem: (id) => state.problems.find((p) => p.id === id),
    count: (problemId) => state.counts[problemId] || 0,
  };
  const session = { get: () => state.me };

  // ================================================================== backend API client
  // All data lives in the Node.js backend (backend/server.js) and its SQLite database.
  async function call(method, url, body) {
    let res;
    try {
      res = await fetch(url, {
        method,
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'nexora' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new Error('Cannot reach the Nexora server. Is it running (npm start)?');
    }
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
    return data;
  }
  const enc = encodeURIComponent;

  const api = {
    async refresh() {
      const s = await call('GET', '/api/state');
      Object.assign(state, { me: s.me, users: s.users, problems: s.problems, submissions: s.submissions, counts: s.counts, demo: s.demo });
    },
    async signUp(role, email, password, profile) {
      await call('POST', '/api/auth/signup', { role, email, password, ...profile });
      return { needsConfirm: false };
    },
    signIn: (email, password, role) => call('POST', '/api/auth/login', { email, password, role }).then((r) => r.user),
    signOut: () => call('POST', '/api/auth/logout'),
    saveProblem: (data, id) => (id ? call('PUT', `/api/problems/${enc(id)}`, data) : call('POST', '/api/problems', data)).then((r) => r.id),
    setProblemStatus: (id, status) => call('PATCH', `/api/problems/${enc(id)}/status`, { status }),
    deleteProblem: (id) => call('DELETE', `/api/problems/${enc(id)}`),
    submitSolution: (problemId, d) => call('POST', `/api/problems/${enc(problemId)}/submissions`, d),
    withdrawSubmission: (id) => call('DELETE', `/api/submissions/${enc(id)}`),
    reviewSubmission: (id, status, feedback) => call('PATCH', `/api/submissions/${enc(id)}/review`, { status, feedback }),
  };

  // ------------------------------------------------------------------ navigation
  const go = (path) => { if (location.hash === '#' + path) render(); else location.hash = '#' + path; };

  function renderNav() {
    const me = session.get();
    const hash = location.hash || '#/';
    const link = (href, text) => `<a class="link ${hash.startsWith(href) && href !== '#/' ? 'active' : ''}" href="${href}">${text}</a>`;
    let html = link('#/problems', 'Browse problems');
    if (!me) {
      html += link('#/login', 'Sign in');
      html += `<a class="btn sm" href="#/signup">Get started</a>`;
    } else {
      html += link('#/dashboard', 'Dashboard');
      if (me.role === 'company') html += `<a class="btn sm" href="#/new-problem">+ Post a problem</a>`;
      html += `<div class="nav-user">
        <span class="avatar ${me.role}" title="${esc(me.name)}">${esc(initials(me.name))}</span>
        <div class="small"><div><strong>${esc(me.name)}</strong></div><div class="muted">${me.role === 'company' ? 'Company' : 'Student'}</div></div>
        <button class="btn ghost sm" id="logout">Sign out</button>
      </div>`;
    }
    $('#nav-links').innerHTML = html;
    $('#nav-links').classList.remove('open');
    const lo = $('#logout');
    if (lo) lo.onclick = () => busy(lo, async () => { await api.signOut(); toast('Signed out'); go('/'); });
  }

  // ------------------------------------------------------------------ shared UI pieces
  function problemCard(p) {
    const company = db.user(p.companyId) || { name: 'Unknown' };
    const subs = db.count(p.id);
    const d = daysLeft(p.deadline);
    const deadlineTag = !isOpen(p)
      ? `<span class="tag danger">Closed</span>`
      : d <= 7 ? `<span class="tag warn">${d} day${d === 1 ? '' : 's'} left</span>` : `<span class="tag">${d} days left</span>`;
    return `<a class="card problem-card" href="#/problem/${esc(p.id)}">
      <div class="row spread">
        <div class="company-line"><span class="avatar company">${esc(initials(company.name))}</span>${esc(company.name)}</div>
        ${deadlineTag}
      </div>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.summary)}</p>
      <div class="tags"><span class="tag blue">${esc(p.category)}</span><span class="tag teal">🎓 ${esc(p.sponsorType)}</span></div>
      <div class="card-foot"><span>${subs} solution${subs === 1 ? '' : 's'} submitted</span><span>Posted ${fmtDate(p.createdAt)}</span></div>
    </a>`;
  }

  const empty = (icon, text, action = '') => `<div class="empty"><div class="icon">${icon}</div><p>${text}</p>${action}</div>`;
  const statusTag = (s) => `<span class="tag ${STATUS[s].cls}">${STATUS[s].label}</span>`;

  // ------------------------------------------------------------------ views
  function viewHome() {
    const open = db.problems().filter(isOpen);
    const companies = db.users().filter((u) => u.role === 'company').length;
    const subs = Object.values(state.counts).reduce((a, b) => a + b, 0);
    const latest = [...open].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);

    return `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <span class="eyebrow">Industry × Students</span>
          <h1>Solve real industry problems. Get sponsored.</h1>
          <p class="lead">Leading tech companies publish the challenges they actually face. Students propose solutions — and the best ones earn internships, scholarships, research funding and job offers.</p>
          <div class="row" style="margin-top:1.75rem">
            <a class="btn lg" href="#/signup?role=student">I'm a student</a>
            <a class="btn lg secondary" href="#/signup?role=company">I'm a company</a>
          </div>
        </div>
        <div class="hero-card">
          <div class="mini"><div class="small muted">A company posted</div><strong>Predict network link failures before they happen</strong></div>
          <div class="mini"><div class="small muted">A student submitted a solution</div><strong>Gradient-boosted early warning model</strong></div>
          <div class="mini"><div class="small muted">Status update</div><strong>✅ Shortlisted for a paid internship</strong></div>
        </div>
      </div>
    </section>
    <div class="container">
      <div class="stats-band">
        <div class="stat"><div class="num">${companies}</div><div class="lbl">Companies posting challenges</div></div>
        <div class="stat"><div class="num">${open.length}</div><div class="lbl">Open problems right now</div></div>
        <div class="stat"><div class="num">${subs}</div><div class="lbl">Student solutions submitted</div></div>
      </div>
    </div>
    <section class="section">
      <div class="container two-col">
        <div class="how">
          <h3><span class="pill-icon" style="background:var(--primary-soft)">🏢</span>For companies</h3>
          <ol>
            <li>Create a company account in under a minute.</li>
            <li>Publish a problem your teams are facing, and what you offer as sponsorship.</li>
            <li>Review student proposals, shortlist, give feedback and sponsor the best.</li>
          </ol>
          <a class="btn secondary" style="margin-top:1rem" href="#/signup?role=company">Post your first problem →</a>
        </div>
        <div class="how">
          <h3><span class="pill-icon" style="background:var(--accent-soft)">🎓</span>For students</h3>
          <ol>
            <li>Sign up with your university details.</li>
            <li>Browse real problems by field, sponsorship type and deadline.</li>
            <li>Present your solution directly to the company and track its status.</li>
          </ol>
          <a class="btn secondary" style="margin-top:1rem" href="#/problems">Browse problems →</a>
        </div>
      </div>
    </section>
    <section class="section" style="padding-top:0">
      <div class="container">
        <div class="section-head"><h2>Latest open problems</h2><a href="#/problems">View all →</a></div>
        <div class="grid">${latest.map(problemCard).join('') || empty('📭', 'No open problems yet — companies, be the first to post one!')}</div>
      </div>
    </section>`;
  }

  function viewProblems(params) {
    const companies = db.users().filter((u) => u.role === 'company');
    setTimeout(() => {
      const apply = () => {
        const q = $('#f-q').value.trim().toLowerCase();
        const cat = $('#f-cat').value;
        const sp = $('#f-sp').value;
        const sort = $('#f-sort').value;
        const list = db.problems().filter((p) => {
          if (sort !== 'all' && !isOpen(p)) return false;
          if (cat && p.category !== cat) return false;
          if (sp && p.sponsorType !== sp) return false;
          if (params.get('company') && p.companyId !== params.get('company')) return false;
          if (!q) return true;
          const c = db.user(p.companyId)?.name || '';
          return [p.title, p.summary, p.description, c, ...(p.tags || [])].join(' ').toLowerCase().includes(q);
        });
        if (sort === 'deadline') list.sort((a, b) => a.deadline.localeCompare(b.deadline));
        else list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        $('#p-count').textContent = `${list.length} problem${list.length === 1 ? '' : 's'}`;
        $('#p-grid').innerHTML = list.map(problemCard).join('') || empty('🔍', 'No problems match your filters.');
      };
      $$('.filters input, .filters select').forEach((el) => el.addEventListener('input', apply));
      apply();
    });
    const filterCompany = params.get('company') ? db.user(params.get('company')) : null;
    return `
    <div class="container">
      <div class="page-head">
        <h1>${filterCompany ? esc(filterCompany.name) + ' — problems' : 'Browse industry problems'}</h1>
        <p class="muted">${filterCompany ? esc(filterCompany.about || '') + ' <a href="#/problems">Show all companies</a>' : `Real challenges from ${companies.length} compan${companies.length === 1 ? 'y' : 'ies'}. Find one you can solve and present your idea.`}</p>
      </div>
      <div class="filters">
        <input id="f-q" class="search" placeholder="Search by keyword, company or tag…" value="${esc(params.get('q') || '')}">
        <select id="f-cat"><option value="">All fields</option>${CATEGORIES.map((c) => `<option>${c}</option>`).join('')}</select>
        <select id="f-sp"><option value="">All sponsorship types</option>${SPONSOR_TYPES.map((c) => `<option>${c}</option>`).join('')}</select>
        <select id="f-sort"><option value="newest">Open · newest</option><option value="deadline">Open · closing soon</option><option value="all">All (incl. closed)</option></select>
      </div>
      <p class="muted small" id="p-count"></p>
      <div class="grid" id="p-grid" style="padding-bottom:3rem"></div>
    </div>`;
  }

  function viewProblem(id) {
    const p = db.problem(id);
    if (!p) return viewNotFound();
    const company = db.user(p.companyId) || { name: 'Unknown company' };
    const me = session.get();
    const subs = db.submissions().filter((s) => s.problemId === p.id);
    const isOwner = me && me.id === p.companyId;
    const open = isOpen(p);
    const d = daysLeft(p.deadline);

    let panel = '';
    if (isOwner) {
      panel = ownerSubmissionsPanel(subs);
    } else if (me && me.role === 'student') {
      const mine = subs.find((s) => s.studentId === me.id);
      panel = mine ? mySubmissionPanel(mine) : open ? submitForm() : `<div class="card">${empty('🔒', 'This problem is closed for new submissions.')}</div>`;
    } else if (me && me.role === 'company') {
      panel = `<div class="card">${empty('🏢', 'You are signed in as a company. Only students can submit solutions.')}</div>`;
    } else {
      panel = `<div class="card center">
        <h3>Have a solution?</h3>
        <p class="muted">Sign in as a student to present your idea to ${esc(company.name)}.</p>
        <div class="row" style="justify-content:center">
          <a class="btn" href="#/login?next=/problem/${esc(p.id)}">Sign in</a>
          <a class="btn secondary" href="#/signup?role=student&next=/problem/${esc(p.id)}">Create student account</a>
        </div></div>`;
    }

    setTimeout(() => bindProblemPage(p));

    return `
    <div class="container">
      <div class="page-head">
        <a href="#/problems" class="small">← All problems</a>
        <div class="row" style="margin:.75rem 0 .5rem">
          <span class="tag blue">${esc(p.category)}</span>
          ${open ? `<span class="tag ok">Open</span>` : `<span class="tag danger">Closed</span>`}
          ${(p.tags || []).map((t) => `<span class="tag">#${esc(t)}</span>`).join('')}
        </div>
        <h1>${esc(p.title)}</h1>
        <p class="muted">Posted by <a href="#/problems?company=${esc(p.companyId)}">${esc(company.name)}</a> · ${fmtDate(p.createdAt)}</p>
      </div>
      <div class="detail-layout">
        <div class="stack">
          <div class="card">
            <h3>Summary</h3><p class="prose">${esc(p.summary)}</p>
            <h3>The problem in detail</h3><p class="prose">${esc(p.description)}</p>
            ${p.requirements ? `<h3>What we expect in a proposal</h3><p class="prose" style="margin:0">${esc(p.requirements)}</p>` : ''}
          </div>
          ${panel}
        </div>
        <aside>
          <div class="card sponsor-box">
            <div class="small muted">Sponsorship offered</div>
            <div class="big">🎓 ${esc(p.sponsorType)}</div>
            <p style="margin:.5rem 0 0">${esc(p.reward)}</p>
          </div>
          <div class="card kv">
            <div><span class="k">Deadline</span><span class="v">${fmtDate(p.deadline + 'T12:00:00')}</span></div>
            <div><span class="k">Time left</span><span class="v">${open ? `${d} day${d === 1 ? '' : 's'}` : 'Closed'}</span></div>
            <div><span class="k">Solutions submitted</span><span class="v">${db.count(p.id)}</span></div>
          </div>
          <div class="card">
            <div class="row"><span class="avatar company lg">${esc(initials(company.name))}</span><div><strong>${esc(company.name)}</strong><div class="small muted">${esc(company.industry || '')}</div></div></div>
            ${company.about ? `<p class="small muted" style="margin:.75rem 0 0">${esc(company.about)}</p>` : ''}
            ${safeUrl(company.website) ? `<p class="small" style="margin:.5rem 0 0"><a href="${esc(company.website)}" target="_blank" rel="noopener">Website ↗</a></p>` : ''}
          </div>
          ${isOwner ? `<div class="card stack">
            <a class="btn secondary" href="#/edit-problem/${esc(p.id)}">✏️ Edit problem</a>
            <button class="btn ${p.status === 'open' ? 'warn' : 'ok'}" id="toggle-status">${p.status === 'open' ? 'Close submissions' : 'Re-open submissions'}</button>
            <button class="btn danger" id="delete-problem">Delete problem</button>
          </div>` : ''}
        </aside>
      </div>
    </div>`;
  }

  function submitForm() {
    return `<div class="card">
      <h3>Present your solution</h3>
      <p class="muted small">Your proposal goes directly to the company. Be clear and concrete.</p>
      <form class="form" id="submit-form">
        <div class="field"><label>Solution title *</label><input name="title" required maxlength="120" placeholder="e.g. Lightweight anomaly detection at the edge"></div>
        <div class="field"><label>One-paragraph summary *</label><textarea name="summary" required maxlength="600" style="min-height:80px" placeholder="What is your idea and why does it work?"></textarea></div>
        <div class="field"><label>Approach & details *</label><textarea name="approach" required style="min-height:160px" placeholder="Method, architecture, tools, timeline, expected results…"></textarea></div>
        <div class="form-grid">
          <div class="field"><label>Link (optional)</label><input name="link" type="url" placeholder="https://github.com/… or slides"><span class="hint">Repo, slides, video or prototype.</span></div>
          <div class="field"><label>Team members (optional)</label><input name="team" placeholder="Solo, or list names"></div>
        </div>
        <div class="field"><label>Message to the company</label><textarea name="message" style="min-height:80px" placeholder="Why you want this sponsorship…"></textarea></div>
        <div class="error" id="submit-error"></div>
        <div><button class="btn" type="submit">Submit solution</button></div>
      </form>
    </div>`;
  }

  function mySubmissionPanel(s) {
    return `<div class="card">
      <div class="sub-head"><h3 style="margin:0">Your submission</h3>${statusTag(s.status)}</div>
      <h4 style="margin-top:1rem">${esc(s.title)}</h4>
      <p class="prose">${esc(s.summary)}</p>
      <details class="more"><summary>Show full approach</summary><p class="prose" style="margin-top:.5rem">${esc(s.approach)}</p></details>
      ${safeUrl(s.link) ? `<p class="small" style="margin-top:.5rem"><a href="${esc(s.link)}" target="_blank" rel="noopener">Attached link ↗</a></p>` : ''}
      ${s.feedback ? `<div class="feedback"><strong>Company feedback:</strong> ${esc(s.feedback)}</div>` : ''}
      <p class="small muted" style="margin:.75rem 0 0">Submitted ${fmtDate(s.createdAt)}</p>
      ${s.status === 'pending' ? `<button class="btn danger sm" style="margin-top:.75rem" data-withdraw="${esc(s.id)}">Withdraw submission</button>` : ''}
    </div>`;
  }

  function ownerSubmissionsPanel(subs) {
    if (!subs.length) return `<div class="card"><h3>Student solutions</h3>${empty('📨', 'No submissions yet. Students will appear here as they present solutions.')}</div>`;
    const order = { pending: 0, shortlisted: 1, accepted: 2, declined: 3 };
    subs.sort((a, b) => order[a.status] - order[b.status] || b.createdAt.localeCompare(a.createdAt));
    return `<div class="card">
      <h3>Student solutions (${subs.length})</h3>
      ${subs.map((s) => {
        const st = db.user(s.studentId) || { name: 'Unknown student' };
        return `<div class="sub" data-sub="${esc(s.id)}">
          <div class="sub-head">
            <div class="row"><span class="avatar">${esc(initials(st.name))}</span>
              <div><strong>${esc(st.name)}</strong><div class="small muted">${esc([st.major, st.university, st.gradYear && 'Class of ' + st.gradYear].filter(Boolean).join(' · '))}</div></div></div>
            ${statusTag(s.status)}
          </div>
          <h4 style="margin-top:.9rem">${esc(s.title)}</h4>
          <p class="prose" style="margin-bottom:.25rem">${esc(s.summary)}</p>
          <details class="more"><summary>Full proposal</summary>
            <p class="prose" style="margin-top:.5rem">${esc(s.approach)}</p>
            ${s.team ? `<p class="small"><strong>Team:</strong> ${esc(s.team)}</p>` : ''}
            ${s.message ? `<p class="small"><strong>Message:</strong> ${esc(s.message)}</p>` : ''}
            ${safeUrl(s.link) ? `<p class="small"><a href="${esc(s.link)}" target="_blank" rel="noopener">Open attached link ↗</a></p>` : ''}
            <p class="small muted">${st.email ? 'Contact: ' + esc(st.email) + ' · ' : ''}Submitted ${fmtDate(s.createdAt)}</p>
          </details>
          <div class="field" style="margin-top:.75rem"><label class="small">Feedback to student</label><textarea class="fb" style="min-height:60px" placeholder="Optional feedback…">${esc(s.feedback)}</textarea></div>
          <div class="actions">
            <button class="btn sm secondary" data-act="feedback">Save feedback</button>
            <button class="btn sm" data-act="shortlisted">Shortlist</button>
            <button class="btn sm ok" data-act="accepted">Sponsor ✓</button>
            <button class="btn sm danger" data-act="declined">Decline</button>
            ${s.status !== 'pending' ? `<button class="btn sm ghost" data-act="pending">Reset</button>` : ''}
          </div>
        </div>`;
      }).join('')}
    </div>`;
  }

  function bindProblemPage(p) {
    const form = $('#submit-form');
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(form));
        const err = $('#submit-error');
        if (f.link && !safeUrl(f.link)) { err.textContent = 'Link must start with http:// or https://'; return; }
        busy(form.querySelector('button[type=submit]'), async () => {
          await api.submitSolution(p.id, { title: f.title.trim(), summary: f.summary.trim(), approach: f.approach.trim(), link: f.link.trim(), team: f.team.trim(), message: f.message.trim() });
          toast('Solution submitted to the company 🚀');
          await render();
        }, err);
      };
    }
    $$('[data-withdraw]').forEach((b) => (b.onclick = () => {
      if (!confirm('Withdraw this submission?')) return;
      busy(b, async () => { await api.withdrawSubmission(b.dataset.withdraw); toast('Submission withdrawn'); await render(); });
    }));
    $$('[data-sub]').forEach((card) => {
      $$('[data-act]', card).forEach((btn) => (btn.onclick = () => busy(btn, async () => {
        const s = db.submissions().find((x) => x.id === card.dataset.sub);
        const status = btn.dataset.act === 'feedback' ? s.status : btn.dataset.act;
        await api.reviewSubmission(s.id, status, $('.fb', card).value.trim());
        toast(btn.dataset.act === 'feedback' ? 'Feedback saved' : `Marked as ${STATUS[status].label}`);
        await render();
      })));
    });
    const ts = $('#toggle-status');
    if (ts) ts.onclick = () => busy(ts, async () => {
      const next = p.status === 'open' ? 'closed' : 'open';
      await api.setProblemStatus(p.id, next);
      toast(next === 'open' ? 'Submissions re-opened' : 'Submissions closed');
      await render();
    });
    const del = $('#delete-problem');
    if (del) del.onclick = () => {
      if (!confirm('Delete this problem and all its submissions? This cannot be undone.')) return;
      busy(del, async () => { await api.deleteProblem(p.id); toast('Problem deleted'); go('/dashboard'); });
    };
  }

  function viewProblemForm(id) {
    const me = session.get();
    if (!me || me.role !== 'company') return viewGuard('company');
    const p = id ? db.problem(id) : null;
    if (id && (!p || p.companyId !== me.id)) return viewNotFound();
    const v = p || { title: '', category: '', summary: '', description: '', requirements: '', sponsorType: '', reward: '', deadline: '', tags: [] };
    const minDate = new Date().toISOString().slice(0, 10);

    setTimeout(() => {
      const form = $('#problem-form');
      form.onsubmit = (e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(form));
        const data = {
          title: f.title.trim(), category: f.category, summary: f.summary.trim(), description: f.description.trim(),
          requirements: f.requirements.trim(), sponsorType: f.sponsorType, reward: f.reward.trim(), deadline: f.deadline,
          tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 8),
        };
        busy(form.querySelector('button[type=submit]'), async () => {
          const pid = await api.saveProblem(data, p?.id);
          toast(p ? 'Problem updated' : 'Problem published — students can now see it');
          go('/problem/' + pid);
        }, $('#problem-error'));
      };
    });

    return `
    <div class="container" style="max-width:820px">
      <div class="page-head">
        <a href="#/dashboard" class="small">← Dashboard</a>
        <h1 style="margin-top:.5rem">${p ? 'Edit problem' : 'Publish a new problem'}</h1>
        <p class="muted">Describe a real challenge your team faces and what you'll offer the student who solves it.</p>
      </div>
      <form class="card form" id="problem-form" style="margin-bottom:3rem">
        <div class="field"><label>Problem title *</label><input name="title" required maxlength="120" value="${esc(v.title)}" placeholder="e.g. Reduce packet loss on congested Wi-Fi in large venues"></div>
        <div class="form-grid">
          <div class="field"><label>Field *</label><select name="category" required><option value="">Choose…</option>${CATEGORIES.map((c) => `<option ${c === v.category ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
          <div class="field"><label>Submission deadline *</label><input type="date" name="deadline" required min="${p ? '' : minDate}" value="${esc(v.deadline)}"></div>
        </div>
        <div class="field"><label>Short summary *</label><textarea name="summary" required maxlength="400" style="min-height:80px" placeholder="One or two sentences shown on the problem card.">${esc(v.summary)}</textarea></div>
        <div class="field"><label>Full description *</label><textarea name="description" required style="min-height:170px" placeholder="Context, constraints, data available, what success looks like…">${esc(v.description)}</textarea></div>
        <div class="field"><label>What you expect in a proposal</label><textarea name="requirements" placeholder="• Architecture diagram&#10;• Evaluation method&#10;• Prototype (optional)">${esc(v.requirements)}</textarea></div>
        <div class="form-grid">
          <div class="field"><label>Sponsorship type *</label><select name="sponsorType" required><option value="">Choose…</option>${SPONSOR_TYPES.map((c) => `<option ${c === v.sponsorType ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
          <div class="field"><label>Sponsorship details *</label><input name="reward" required value="${esc(v.reward)}" placeholder="e.g. 3-month paid internship + mentor"></div>
        </div>
        <div class="field"><label>Tags</label><input name="tags" value="${esc((v.tags || []).join(', '))}" placeholder="comma separated, e.g. wifi, RF, optimization"></div>
        <div class="error" id="problem-error"></div>
        <div class="row"><button class="btn" type="submit">${p ? 'Save changes' : 'Publish problem'}</button><a class="btn ghost" href="#/dashboard">Cancel</a></div>
      </form>
    </div>`;
  }

  function viewDashboard() {
    const me = session.get();
    if (!me) return viewGuard();
    return me.role === 'company' ? companyDashboard(me) : studentDashboard(me);
  }

  function companyDashboard(me) {
    const mine = db.problems().filter((p) => p.companyId === me.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const ids = new Set(mine.map((p) => p.id));
    const subs = db.submissions().filter((s) => ids.has(s.problemId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const pending = subs.filter((s) => s.status === 'pending').length;
    const sponsored = subs.filter((s) => s.status === 'accepted').length;

    return `
    <div class="container">
      <div class="page-head row spread">
        <div><h1>${esc(me.name)}</h1><p class="muted" style="margin:0">Company dashboard${me.industry ? ' · ' + esc(me.industry) : ''}</p></div>
        <a class="btn" href="#/new-problem">+ Post a new problem</a>
      </div>
      <div class="dash-stats">
        <div class="stat"><div class="num">${mine.filter(isOpen).length}</div><div class="lbl">Open problems</div></div>
        <div class="stat"><div class="num">${subs.length}</div><div class="lbl">Solutions received</div></div>
        <div class="stat"><div class="num">${pending}</div><div class="lbl">Awaiting review</div></div>
        <div class="stat"><div class="num">${sponsored}</div><div class="lbl">Students sponsored</div></div>
      </div>
      <div class="dash-grid">
        <div class="card">
          <h3>Your problems</h3>
          ${mine.length ? `<div class="table-wrap"><table>
            <thead><tr><th>Problem</th><th>Status</th><th>Deadline</th><th>Solutions</th></tr></thead>
            <tbody>${mine.map((p) => {
              const n = subs.filter((s) => s.problemId === p.id);
              const np = n.filter((s) => s.status === 'pending').length;
              return `<tr>
                <td><a href="#/problem/${esc(p.id)}"><strong>${esc(p.title)}</strong></a><div class="small muted">${esc(p.category)} · ${esc(p.sponsorType)}</div></td>
                <td>${isOpen(p) ? '<span class="tag ok">Open</span>' : '<span class="tag danger">Closed</span>'}</td>
                <td class="small">${fmtDate(p.deadline + 'T12:00:00')}</td>
                <td>${n.length}${np ? ` <span class="tag warn">${np} new</span>` : ''}</td>
              </tr>`;
            }).join('')}</tbody></table></div>`
            : empty('📝', 'You haven\'t published any problems yet.', '<a class="btn" href="#/new-problem">Publish your first problem</a>')}
        </div>
        <div class="card">
          <h3>Recent submissions</h3>
          ${subs.slice(0, 6).map((s) => {
            const st = db.user(s.studentId) || { name: '?' };
            const p = db.problem(s.problemId);
            return `<a class="sub" href="#/problem/${esc(s.problemId)}" style="display:block;color:inherit;text-decoration:none">
              <div class="sub-head"><div class="row"><span class="avatar">${esc(initials(st.name))}</span><strong>${esc(st.name)}</strong></div>${statusTag(s.status)}</div>
              <div class="small" style="margin-top:.5rem"><strong>${esc(s.title)}</strong></div>
              <div class="small muted">for “${esc(p?.title || '')}”</div>
            </a>`;
          }).join('') || empty('📨', 'No submissions yet.')}
        </div>
      </div>
    </div>`;
  }

  function studentDashboard(me) {
    const subs = db.submissions().filter((s) => s.studentId === me.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const done = new Set(subs.map((s) => s.problemId));
    const recs = db.problems().filter((p) => isOpen(p) && !done.has(p.id)).sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 4);
    const count = (st) => subs.filter((s) => s.status === st).length;

    return `
    <div class="container">
      <div class="page-head row spread">
        <div><h1>Hi, ${esc(me.name.split(' ')[0])} 👋</h1><p class="muted" style="margin:0">${esc([me.major, me.university].filter(Boolean).join(' · '))}</p></div>
        <a class="btn" href="#/problems">Find problems to solve</a>
      </div>
      <div class="dash-stats">
        <div class="stat"><div class="num">${subs.length}</div><div class="lbl">Solutions submitted</div></div>
        <div class="stat"><div class="num">${count('pending')}</div><div class="lbl">Under review</div></div>
        <div class="stat"><div class="num">${count('shortlisted')}</div><div class="lbl">Shortlisted</div></div>
        <div class="stat"><div class="num">${count('accepted')}</div><div class="lbl">Sponsorships won</div></div>
      </div>
      <div class="dash-grid">
        <div class="card">
          <h3>My submissions</h3>
          ${subs.map((s) => {
            const p = db.problem(s.problemId);
            const c = p ? db.user(p.companyId) : null;
            return `<div class="sub">
              <div class="sub-head"><div><h4>${esc(s.title)}</h4><div class="small muted">For <a href="#/problem/${esc(s.problemId)}">${esc(p?.title || 'Deleted problem')}</a>${c ? ' · ' + esc(c.name) : ''}</div></div>${statusTag(s.status)}</div>
              ${s.feedback ? `<div class="feedback"><strong>Feedback:</strong> ${esc(s.feedback)}</div>` : ''}
              ${p ? `<div class="small muted" style="margin-top:.6rem">Sponsorship: ${esc(p.sponsorType)} — ${esc(p.reward)}</div>` : ''}
            </div>`;
          }).join('') || empty('💡', 'You haven\'t submitted any solutions yet.', '<a class="btn" href="#/problems">Browse problems</a>')}
        </div>
        <div class="card">
          <h3>Recommended for you</h3>
          <p class="small muted">Open problems closing soonest.</p>
          ${recs.map((p) => `<a class="sub" href="#/problem/${esc(p.id)}" style="display:block;color:inherit;text-decoration:none">
            <strong>${esc(p.title)}</strong>
            <div class="small muted">${esc(db.user(p.companyId)?.name || '')} · ${daysLeft(p.deadline)} days left</div>
            <div class="tags" style="margin-top:.4rem"><span class="tag teal">🎓 ${esc(p.sponsorType)}</span></div>
          </a>`).join('') || empty('✅', 'No open problems to recommend right now.')}
        </div>
      </div>
    </div>`;
  }

  function viewAuth(mode, params) {
    if (session.get()) { setTimeout(() => go('/dashboard')); return ''; }
    const next = params.get('next') || '/dashboard';
    let role = params.get('role') === 'company' ? 'company' : 'student';

    const fieldsFor = (r) => r === 'company'
      ? `<div class="field"><label>Company name *</label><input name="name" required placeholder="e.g. Nimbus Networks"></div>
         <div class="form-grid">
           <div class="field"><label>Industry</label><input name="industry" placeholder="e.g. Telecommunications"></div>
           <div class="field"><label>Website</label><input name="website" type="url" placeholder="https://…"></div>
         </div>
         <div class="field"><label>About the company</label><textarea name="about" style="min-height:70px"></textarea></div>`
      : `<div class="field"><label>Full name *</label><input name="name" required placeholder="Your name"></div>
         <div class="form-grid">
           <div class="field"><label>University *</label><input name="university" required></div>
           <div class="field"><label>Major</label><input name="major" placeholder="e.g. Computer Engineering"></div>
         </div>
         <div class="field"><label>Graduation year</label><input name="gradYear" type="number" min="2020" max="2040" placeholder="2027"></div>`;

    setTimeout(() => {
      const form = $('#auth-form');
      const err = $('#auth-error');
      const roleBtns = $$('.role-switch button');
      const paint = () => {
        roleBtns.forEach((b) => b.classList.toggle('active', b.dataset.role === role));
        if (mode === 'signup') $('#role-fields').innerHTML = fieldsFor(role);
      };
      roleBtns.forEach((b) => (b.onclick = () => { role = b.dataset.role; paint(); }));
      paint();
      $$('[data-demo]').forEach((b) => (b.onclick = () => {
        form.email.value = b.dataset.demo; form.password.value = 'demo1234';
        role = b.dataset.demoRole; paint();
      }));
      form.onsubmit = (e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(form));
        const email = f.email.trim().toLowerCase();
        const btn = form.querySelector('button[type=submit]');
        if (mode === 'login') {
          busy(btn, async () => {
            const u = await api.signIn(email, f.password, role);
            toast(`Welcome back, ${u.name}`);
            go(next);
          }, err);
          return;
        }
        if (f.password.length < 8) { err.textContent = 'Password must be at least 8 characters.'; return; }
        if (f.website && !safeUrl(f.website)) { err.textContent = 'Website must start with http:// or https://'; return; }
        const profile = {};
        ['name', 'industry', 'website', 'about', 'university', 'major', 'gradYear'].forEach((k) => { if (f[k] != null) profile[k] = String(f[k]).trim(); });
        busy(btn, async () => {
          const res = await api.signUp(role, email, f.password, profile);
          if (res.needsConfirm) {
            $('.auth-card').innerHTML = `<div class="center"><div style="font-size:2.5rem">📧</div><h2>Check your email</h2>
              <p class="muted">We sent a confirmation link to <strong>${esc(email)}</strong>. Click it to activate your ${role} account, then sign in.</p>
              <a class="btn" href="#/login${role === 'company' ? '?role=company' : ''}">Go to sign in</a></div>`;
            return;
          }
          toast(role === 'company' ? 'Company account created — publish your first problem!' : 'Welcome! Start browsing problems.');
          go(role === 'company' && next === '/dashboard' ? '/new-problem' : next);
        }, err);
      };
    });

    const q = params.get('next') ? `?next=${encodeURIComponent(next)}` : '';
    return `<div class="container auth-wrap">
      <div class="card auth-card">
        <h1 style="font-size:1.6rem">${mode === 'login' ? 'Sign in' : 'Create your account'}</h1>
        <p class="muted">${mode === 'login' ? 'Welcome back to Nexora.' : 'Join as a company to publish problems, or as a student to solve them.'}</p>
        <div class="role-switch"><button type="button" data-role="student">🎓 Student</button><button type="button" data-role="company">🏢 Company</button></div>
        <form class="form" id="auth-form">
          <div id="role-fields"></div>
          <div class="field"><label>Email *</label><input name="email" type="email" required autocomplete="email"></div>
          <div class="field"><label>Password *</label><input name="password" type="password" required autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}"></div>
          <div class="error" id="auth-error"></div>
          <button class="btn" type="submit">${mode === 'login' ? 'Sign in' : 'Create account'}</button>
          <p class="small muted center" style="margin:0">${mode === 'login' ? `No account? <a href="#/signup${q}">Sign up</a>` : `Already registered? <a href="#/login${q}">Sign in</a>`}</p>
        </form>
        ${mode === 'login' && state.demo ? `<div class="demo-box" style="margin-top:1.25rem">
          <strong>Demo accounts</strong> <span class="muted">(password: demo1234)</span><br>
          <button class="btn sm secondary" data-demo="student@demo.com" data-demo-role="student">Student · Sara</button>
          <button class="btn sm secondary" data-demo="nimbus@demo.com" data-demo-role="company">Company · Nimbus</button>
          <button class="btn sm secondary" data-demo="vertex@demo.com" data-demo-role="company">Company · Vertex</button>
        </div>` : ''}
      </div>
    </div>`;
  }

  function viewGuard(role) {
    return `<div class="container auth-wrap"><div class="card auth-card center">
      <h2>${role === 'company' ? 'Company account required' : 'Please sign in'}</h2>
      <p class="muted">${role === 'company' ? 'Only companies can publish problems.' : 'You need to be signed in to view this page.'}</p>
      <a class="btn" href="#/login${role ? '?role=' + role : ''}">Sign in</a></div></div>`;
  }

  function viewNotFound() {
    return `<div class="container">${empty('🧭', 'Page not found.', '<a class="btn" href="#/">Go home</a>')}</div>`;
  }

  // ------------------------------------------------------------------ router
  let renderSeq = 0;
  async function render() {
    const seq = ++renderSeq;
    try { await api.refresh(); }
    catch (e) { console.error(e); toast('Could not load data: ' + (e.message || e)); }
    if (seq !== renderSeq) return; // a newer navigation started while loading

    const raw = location.hash.slice(1) || '/';
    const [path, qs] = raw.split('?');
    const params = new URLSearchParams(qs || '');
    const [a, b] = path.split('/').filter(Boolean);
    let html;
    switch (a) {
      case undefined: html = viewHome(); break;
      case 'problems': html = viewProblems(params); break;
      case 'problem': html = viewProblem(b); break;
      case 'new-problem': html = viewProblemForm(); break;
      case 'edit-problem': html = viewProblemForm(b); break;
      case 'dashboard': html = viewDashboard(); break;
      case 'login': html = viewAuth('login', params); break;
      case 'signup': html = viewAuth('signup', params); break;
      default: html = viewNotFound();
    }
    renderNav();
    $('#app').innerHTML = html;
  }

  let lastPath = location.hash.split('?')[0];
  window.addEventListener('hashchange', () => {
    const path = location.hash.split('?')[0];
    if (path !== lastPath) window.scrollTo(0, 0);
    lastPath = path;
    render();
  });
  $('#nav-toggle').onclick = () => $('#nav-links').classList.toggle('open');

  // ------------------------------------------------------------------ start
  render();
})();
