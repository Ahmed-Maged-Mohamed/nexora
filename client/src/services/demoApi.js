// Browser-only demo backend used ONLY when built with VITE_DEMO_MODE=true (GitHub Pages).
// Normal runs talk directly to the real Node.js + Express + MySQL server.

const STORAGE_KEY = 'nexora_demo_db_v1';
const USER_KEY = 'nexora_demo_user_id';

function futureIso(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function createInitialDb() {
  const now = new Date().toISOString();
  return {
    nextId: 100,
    users: [
      { id: 1, email: 'admin@nexora.demo', password: 'Password123!', role: 'ADMIN', status: 'ACTIVE', createdAt: now },
      {
        id: 2,
        email: 'nimbus@company.demo',
        password: 'Password123!',
        role: 'COMPANY',
        status: 'ACTIVE',
        createdAt: now,
        companyProfile: {
          id: 1,
          userId: 2,
          companyName: 'Nimbus Cloud Labs (Fictional Demo)',
          industry: 'Cloud & AI Infrastructure',
          description: 'Fictional demonstration partner building cloud telemetry and automation tools.',
          website: 'https://nimbus.example.com',
          location: 'Cairo, Egypt',
          size: '50-200',
          registrationRef: 'DEMO-REG-1001',
          verificationStatus: 'APPROVED',
          verificationNotes: 'Verified during demo seed.',
          verifiedAt: now,
          verifiedById: 1,
        },
      },
      {
        id: 3,
        email: 'pending@company.demo',
        password: 'Password123!',
        role: 'COMPANY',
        status: 'ACTIVE',
        createdAt: now,
        companyProfile: {
          id: 2,
          userId: 3,
          companyName: 'Orion Robotics (Fictional Demo)',
          industry: 'Industrial Robotics',
          description: 'Fictional demonstration company awaiting admin verification.',
          website: 'https://orion.example.com',
          location: 'Giza, Egypt',
          size: '10-50',
          registrationRef: 'DEMO-REG-2002',
          verificationStatus: 'PENDING',
          verificationNotes: '',
          verifiedAt: null,
          verifiedById: null,
        },
      },
      {
        id: 4,
        email: 'student@nexora.demo',
        password: 'Password123!',
        role: 'STUDENT',
        status: 'ACTIVE',
        createdAt: now,
        studentProfile: {
          id: 1,
          userId: 4,
          fullName: 'Sara Hassan (Fictional Demo)',
          university: 'Northstar Demo University (Fictional)',
          faculty: 'Computer Science & Information Systems',
          department: 'Computer Science',
          level: 'Senior (Year 4)',
          graduationYear: 2027,
          gpa: '3.75',
          specialization: 'Full-Stack & AI',
          skills: 'React, Node.js, MySQL, Python',
          bio: 'Fictional demo student leading a graduation project team.',
          portfolioLinks: 'https://github.com/example-student',
        },
      },
      {
        id: 5,
        email: 'member@nexora.demo',
        password: 'Password123!',
        role: 'STUDENT',
        status: 'ACTIVE',
        createdAt: now,
        studentProfile: {
          id: 2,
          userId: 5,
          fullName: 'Omar Tarek (Fictional Demo)',
          university: 'Northstar Demo University (Fictional)',
          faculty: 'Computer Science & Information Systems',
          department: 'Network Technology',
          level: 'Senior (Year 4)',
          graduationYear: 2027,
          gpa: '3.60',
          specialization: 'Network Security',
          skills: 'Linux, Docker, Security, Node.js',
          bio: 'Fictional demo teammate focused on security and networking.',
          portfolioLinks: '',
        },
      },
    ],
    categories: [
      { id: 1, name: 'Artificial Intelligence', slug: 'ai', description: 'Machine learning, vision, and NLP challenges.', isActive: true },
      { id: 2, name: 'Cybersecurity', slug: 'cybersecurity', description: 'Network defense, threat detection, and secure systems.', isActive: true },
      { id: 3, name: 'FinTech & Systems', slug: 'fintech', description: 'Scalable backends, analytics, and payment workflows.', isActive: true },
      { id: 4, name: 'IoT & Smart Cities', slug: 'iot', description: 'Embedded sensors, edge computing, and smart logistics.', isActive: true },
    ],
    teams: [
      {
        id: 1,
        name: 'Team Nova (Fictional Demo)',
        description: 'Senior graduation team building real-world systems.',
        university: 'Northstar Demo University (Fictional)',
        specialization: 'AI & Distributed Systems',
        maxSize: 5,
        creatorId: 1,
        members: [
          { id: 1, teamId: 1, studentId: 1, role: 'LEADER' },
          { id: 2, teamId: 1, studentId: 2, role: 'MEMBER' },
        ],
        invitations: [],
      },
    ],
    challenges: [
      {
        id: 1,
        companyId: 1,
        categoryId: 1,
        title: 'Automated Log Anomaly Detector (Fictional Demo)',
        summary: 'Detect unusual traffic spikes and error clusters from microservice logs in real time.',
        description: 'Build a lightweight pipeline that ingests JSON service logs, clusters recurring errors, and flags anomalies with explainable alerts.',
        deliverables: 'Working prototype, REST API, dashboard, and evaluation report.',
        requiredSkills: 'Python, Node.js, React, MySQL',
        difficulty: 'INTERMEDIATE',
        visibility: 'PUBLIC',
        deadline: futureIso(60),
        budgetMin: 15000,
        budgetMax: 30000,
        teamSize: 4,
        status: 'OPEN',
        isFeatured: true,
        createdAt: now,
      },
      {
        id: 2,
        companyId: 1,
        categoryId: 2,
        title: 'Zero-Trust API Gateway Monitor (Fictional Demo)',
        summary: 'Visualize API token usage and detect brute-force or credential stuffing patterns.',
        description: 'Design an educational security dashboard that audits authentication endpoints and alerts engineers about suspicious access bursts.',
        deliverables: 'Security engine, React dashboard, and documentation.',
        requiredSkills: 'Node.js, Security, Networking, React',
        difficulty: 'ADVANCED',
        visibility: 'PUBLIC',
        deadline: futureIso(60),
        budgetMin: 20000,
        budgetMax: 40000,
        teamSize: 5,
        status: 'OPEN',
        isFeatured: true,
        createdAt: now,
      },
    ],
    proposals: [
      {
        id: 1,
        challengeId: 1,
        teamId: 1,
        description: 'Our team proposes a hybrid sliding-window detector with a Node.js ingestion service and React alert board.',
        status: 'ACCEPTED',
        isConfidential: false,
        feedback: 'Strong architecture and clear milestone breakdown.',
        attachments: [],
        createdAt: now,
      },
    ],
    sponsorships: [
      {
        id: 1,
        proposalId: 1,
        supportType: 'Mentorship + Research Grant (Fictional Demo)',
        offeredAmount: 25000,
        terms: 'Fictional demo summary: bi-weekly mentorship sessions and grant disbursed upon milestone completion.',
        expiryDate: futureIso(60),
        status: 'ACCEPTED',
        createdAt: now,
      },
    ],
    projects: [
      {
        id: 1,
        proposalId: 1,
        sponsorshipId: 1,
        title: 'Automated Log Anomaly Detector — Team Nova',
        status: 'ACTIVE',
        completionNotes: '',
        createdAt: now,
        milestones: [
          {
            id: 1,
            projectId: 1,
            title: 'Architecture & Dataset Setup',
            description: 'Finalize database schema and synthetic log generator.',
            dueDate: futureIso(14),
            sortOrder: 1,
            status: 'APPROVED',
            submissionNotes: 'Schema and sample log generator uploaded.',
            deliverableLink: 'https://github.com/example-student/milestone-1',
            reviewNotes: 'Looks great — approved!',
          },
          {
            id: 2,
            projectId: 1,
            title: 'Anomaly Detection MVP',
            description: 'Implement anomaly scoring service and alert view.',
            dueDate: futureIso(30),
            sortOrder: 2,
            status: 'PENDING',
            submissionNotes: '',
            deliverableLink: '',
            reviewNotes: '',
          },
        ],
        reviews: [],
      },
    ],
    notifications: [
      {
        id: 1,
        userId: 4,
        type: 'WELCOME',
        title: 'Welcome to the NEXORA Live Demo',
        message: 'Explore as Student, Company, or Admin. All edits are saved in your browser.',
        link: '/dashboard',
        isRead: false,
        createdAt: now,
      },
    ],
    reports: [],
    contactMessages: [],
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage parse failure
  }
  const fresh = createInitialDb();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

function saveDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function resetDemoDb() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(USER_KEY);
  window.location.reload();
}

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  throw err;
}

function stripPassword(u) {
  if (!u) return null;
  const copy = { ...u };
  delete copy.password;
  return copy;
}

function getCurrentUser(db) {
  const id = Number(localStorage.getItem(USER_KEY) || 0);
  const u = db.users.find((x) => x.id === id) || null;
  if (u && u.status === 'SUSPENDED') return null;
  return u;
}

function pushNotification(db, userId, type, title, message, link = '') {
  db.notifications.unshift({
    id: ++db.nextId,
    userId,
    type,
    title,
    message,
    link,
    isRead: false,
    createdAt: new Date().toISOString(),
  });
}

function hydrateChallenge(db, c) {
  const category = db.categories.find((x) => x.id === c.categoryId);
  const companyUser = db.users.find((u) => u.companyProfile?.id === c.companyId);
  return {
    ...c,
    category,
    company: companyUser?.companyProfile || { companyName: 'Unknown' },
    _count: { proposals: db.proposals.filter((p) => p.challengeId === c.id).length },
  };
}

function hydrateProposal(db, p) {
  const ch = hydrateChallenge(db, db.challenges.find((c) => c.id === p.challengeId));
  const team = db.teams.find((t) => t.id === p.teamId);
  const sponsorships = db.sponsorships.filter((s) => s.proposalId === p.id);
  const project = db.projects.find((pr) => pr.proposalId === p.id) || null;
  return { ...p, challenge: ch, team, sponsorships, project };
}

function hydrateProject(db, pr) {
  const proposal = hydrateProposal(db, db.proposals.find((p) => p.id === pr.proposalId));
  const sponsorship = db.sponsorships.find((s) => s.id === pr.sponsorshipId);
  const reviews = pr.reviews.map((r) => ({
    ...r,
    reviewer: stripPassword(db.users.find((u) => u.id === r.reviewerId)),
  }));
  return { ...pr, proposal, sponsorship, reviews };
}

export async function handleDemoRequest(method, rawPath, body) {
  const db = loadDb();
  const [path, queryStr = ''] = rawPath.split('?');
  const params = new URLSearchParams(queryStr);
  const user = getCurrentUser(db);

  // Auth & CSRF
  if (path === '/auth/csrf') return { csrfToken: 'demo-csrf-token' };
  if (path === '/auth/me') {
    if (!user) fail('Authentication required.', 401);
    return { user: stripPassword(user) };
  }
  if (path === '/auth/logout') {
    localStorage.removeItem(USER_KEY);
    return { message: 'Logged out.' };
  }
  if (path === '/auth/login' && method === 'POST') {
    const found = db.users.find((u) => u.email.toLowerCase() === String(body.email || '').toLowerCase());
    if (!found || found.password !== body.password) fail('Invalid email or password.', 401);
    if (found.status === 'SUSPENDED') fail('Your account has been suspended.', 403);
    localStorage.setItem(USER_KEY, String(found.id));
    return { user: stripPassword(found) };
  }
  if (path === '/auth/register' && method === 'POST') {
    if (!['STUDENT', 'COMPANY'].includes(body.role)) fail('Role must be STUDENT or COMPANY.', 400);
    const email = String(body.email || '').toLowerCase();
    if (db.users.some((u) => u.email === email)) fail('An account with this email already exists.', 409);
    const id = ++db.nextId;
    const pid = ++db.nextId;
    const created = {
      id,
      email,
      password: body.password,
      role: body.role,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      ...(body.role === 'STUDENT'
        ? { studentProfile: { id: pid, userId: id, fullName: body.name, university: '', faculty: '', department: '', level: '', graduationYear: null, gpa: '', specialization: '', skills: '', bio: '', portfolioLinks: '' } }
        : { companyProfile: { id: pid, userId: id, companyName: body.name, industry: '', description: '', website: '', location: '', size: '', registrationRef: '', verificationStatus: 'PENDING', verificationNotes: '' } }),
    };
    db.users.push(created);
    saveDb(db);
    localStorage.setItem(USER_KEY, String(created.id));
    return { user: stripPassword(created) };
  }
  if (path === '/auth/password' && method === 'PATCH') {
    if (!user) fail('Unauthorized', 401);
    if (user.password !== body.currentPassword) fail('Current password is incorrect.', 400);
    user.password = body.newPassword;
    saveDb(db);
    return { message: 'Password updated.' };
  }

  // Public routes
  if (path === '/public/overview') {
    const approvedCompanies = db.users.filter((u) => u.companyProfile?.verificationStatus === 'APPROVED');
    return {
      stats: {
        challenges: db.challenges.filter((c) => c.status === 'OPEN').length,
        verifiedCompanies: approvedCompanies.length,
        teams: db.teams.length,
        sponsoredProjects: db.projects.length,
      },
      featuredChallenges: db.challenges.filter((c) => c.status === 'OPEN' && c.isFeatured).map((c) => hydrateChallenge(db, c)),
      featuredCompanies: approvedCompanies.map((u) => ({
        ...u.companyProfile,
        _count: { challenges: db.challenges.filter((c) => c.companyId === u.companyProfile.id && c.status === 'OPEN').length },
      })),
    };
  }
  if (path === '/public/contact' && method === 'POST') {
    db.contactMessages.push({ id: ++db.nextId, ...body, status: 'NEW', createdAt: new Date().toISOString() });
    saveDb(db);
    return { message: 'Saved' };
  }
  if (path === '/categories') return { categories: db.categories.filter((c) => c.isActive) };
  if (path === '/companies' && method === 'GET') {
    const companies = db.users
      .filter((u) => u.companyProfile?.verificationStatus === 'APPROVED')
      .map((u) => ({
        ...u.companyProfile,
        _count: { challenges: db.challenges.filter((c) => c.companyId === u.companyProfile.id && c.status === 'OPEN').length },
      }));
    return { companies };
  }

  // Profiles
  if (path === '/students/profile' && method === 'PUT') {
    Object.assign(user.studentProfile, body);
    saveDb(db);
    return { profile: user.studentProfile };
  }
  if (path === '/companies/profile' && method === 'PUT') {
    Object.assign(user.companyProfile, body);
    saveDb(db);
    return { profile: user.companyProfile };
  }

  // Dashboard
  if (path === '/users/dashboard') {
    if (!user) fail('Unauthorized', 401);
    if (user.role === 'STUDENT') {
      const sid = user.studentProfile.id;
      const myTeamIds = db.teams.filter((t) => t.members.some((m) => m.studentId === sid)).map((t) => t.id);
      const myProps = db.proposals.filter((p) => myTeamIds.includes(p.teamId));
      const myProjs = db.projects.filter((pr) => myProps.some((p) => p.id === pr.proposalId));
      return {
        metrics: [
          { label: 'My Teams', value: myTeamIds.length },
          { label: 'Proposals Sent', value: myProps.length },
          { label: 'Sponsored Projects', value: myProjs.length },
          { label: 'Unread Alerts', value: db.notifications.filter((n) => n.userId === user.id && !n.isRead).length },
        ],
        chart: {
          title: 'Proposals by Status',
          items: ['SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'].map((s) => ({
            label: s.replace('_', ' '),
            value: myProps.filter((p) => p.status === s).length,
          })),
        },
      };
    }
    if (user.role === 'COMPANY') {
      const cid = user.companyProfile.id;
      const myCh = db.challenges.filter((c) => c.companyId === cid);
      const myChIds = myCh.map((c) => c.id);
      const myProps = db.proposals.filter((p) => myChIds.includes(p.challengeId));
      return {
        verificationStatus: user.companyProfile.verificationStatus,
        metrics: [
          { label: 'My Challenges', value: myCh.length },
          { label: 'Proposals Received', value: myProps.length },
          { label: 'Pending Offers', value: db.sponsorships.filter((s) => s.status === 'PENDING' && myProps.some((p) => p.id === s.proposalId)).length },
          { label: 'Sponsored Projects', value: db.projects.filter((pr) => myProps.some((p) => p.id === pr.proposalId)).length },
        ],
        chart: {
          title: 'Challenges by Status',
          items: ['DRAFT', 'OPEN', 'CLOSED', 'ARCHIVED'].map((s) => ({ label: s, value: myCh.filter((c) => c.status === s).length })),
        },
      };
    }
    return {
      metrics: [
        { label: 'Total Users', value: db.users.length },
        { label: 'Pending Companies', value: db.users.filter((u) => u.companyProfile?.verificationStatus === 'PENDING').length },
        { label: 'Open Challenges', value: db.challenges.filter((c) => c.status === 'OPEN').length },
        { label: 'Open Reports', value: db.reports.filter((r) => ['OPEN', 'UNDER_REVIEW'].includes(r.status)).length },
      ],
      chart: {
        title: 'Platform Funnel',
        items: [
          { label: 'Users', value: db.users.length },
          { label: 'Open Challenges', value: db.challenges.filter((c) => c.status === 'OPEN').length },
          { label: 'Proposals', value: db.proposals.length },
          { label: 'Projects', value: db.projects.length },
        ],
      },
    };
  }

  // Challenges
  if (path === '/challenges' && method === 'GET') {
    let list = db.challenges.map((c) => hydrateChallenge(db, c));
    if (params.get('mine') === 'true' && user?.role === 'COMPANY') {
      list = list.filter((c) => c.companyId === user.companyProfile.id);
    } else {
      list = list.filter((c) => ['OPEN', 'CLOSED'].includes(c.status) && c.company.verificationStatus === 'APPROVED');
      if (params.get('status')) list = list.filter((c) => c.status === params.get('status'));
    }
    const q = (params.get('q') || '').toLowerCase();
    if (q) list = list.filter((c) => `${c.title} ${c.summary} ${c.requiredSkills}`.toLowerCase().includes(q));
    if (params.get('categoryId')) list = list.filter((c) => c.categoryId === Number(params.get('categoryId')));
    if (params.get('skill')) list = list.filter((c) => (c.requiredSkills || '').toLowerCase().includes(params.get('skill').toLowerCase()));
    if (params.get('hasBudget') === 'true') list = list.filter((c) => c.budgetMax != null);
    if (params.get('sort') === 'deadline') list.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    if (params.get('sort') === 'budget') list.sort((a, b) => (b.budgetMax || 0) - (a.budgetMax || 0));
    return { items: list, pagination: { page: 1, limit: 50, total: list.length, pages: 1 } };
  }
  if (/^\/challenges\/\d+$/.test(path) && method === 'GET') {
    const id = Number(path.split('/')[2]);
    const ch = db.challenges.find((c) => c.id === id);
    if (!ch) fail('Challenge not found.', 404);
    return { challenge: hydrateChallenge(db, ch) };
  }
  if (path === '/challenges' && method === 'POST') {
    if (user?.companyProfile?.verificationStatus !== 'APPROVED') fail('Only approved companies can publish challenges.', 403);
    const created = { id: ++db.nextId, companyId: user.companyProfile.id, isFeatured: false, createdAt: new Date().toISOString(), ...body };
    db.challenges.unshift(created);
    saveDb(db);
    return { challenge: hydrateChallenge(db, created) };
  }
  if (/^\/challenges\/\d+$/.test(path) && method === 'PUT') {
    const ch = db.challenges.find((c) => c.id === Number(path.split('/')[2]));
    Object.assign(ch, body);
    saveDb(db);
    return { challenge: hydrateChallenge(db, ch) };
  }
  if (/^\/challenges\/\d+\/status$/.test(path) && method === 'PATCH') {
    const ch = db.challenges.find((c) => c.id === Number(path.split('/')[2]));
    ch.status = body.status;
    saveDb(db);
    return { challenge: ch };
  }

  // Teams
  if (path === '/teams' && method === 'GET') {
    const sid = user.studentProfile.id;
    const hydrateStudent = (studentId) => {
      const u = db.users.find((x) => x.studentProfile?.id === studentId);
      return { ...u.studentProfile, user: { id: u.id, email: u.email } };
    };
    const teams = db.teams
      .filter((t) => t.members.some((m) => m.studentId === sid))
      .map((t) => ({
        ...t,
        myRole: t.members.find((m) => m.studentId === sid).role,
        members: t.members.map((m) => ({ ...m, student: hydrateStudent(m.studentId) })),
        invitations: t.invitations.map((inv) => ({ ...inv, invitedStudent: hydrateStudent(inv.invitedStudentId) })),
      }));
    const incomingInvitations = db.teams.flatMap((t) =>
      t.invitations
        .filter((inv) => inv.invitedStudentId === sid && inv.status === 'PENDING')
        .map((inv) => ({ ...inv, team: { id: t.id, name: t.name, university: t.university, specialization: t.specialization } }))
    );
    return { teams, incomingInvitations };
  }
  if (path === '/teams' && method === 'POST') {
    const id = ++db.nextId;
    const team = {
      id,
      ...body,
      maxSize: Number(body.maxSize || 5),
      creatorId: user.studentProfile.id,
      members: [{ id: ++db.nextId, teamId: id, studentId: user.studentProfile.id, role: 'LEADER' }],
      invitations: [],
    };
    db.teams.push(team);
    saveDb(db);
    return { team };
  }
  if (/^\/teams\/\d+\/invitations$/.test(path) && method === 'POST') {
    const team = db.teams.find((t) => t.id === Number(path.split('/')[2]));
    const target = db.users.find((u) => u.email.toLowerCase() === String(body.email || '').toLowerCase() && u.role === 'STUDENT');
    if (!target) fail('No registered student found with that email.', 404);
    const inv = { id: ++db.nextId, teamId: team.id, invitedStudentId: target.studentProfile.id, status: 'PENDING' };
    team.invitations.push(inv);
    pushNotification(db, target.id, 'TEAM_INVITATION', 'New Team Invitation', `Invited to join "${team.name}".`, '/teams');
    saveDb(db);
    return { invitation: inv };
  }
  if (/^\/teams\/invitations\/\d+\/(accept|decline|cancel)$/.test(path)) {
    const [, , , invIdStr, action] = path.split('/');
    const invId = Number(invIdStr);
    for (const t of db.teams) {
      const inv = t.invitations.find((x) => x.id === invId);
      if (inv) {
        inv.status = action === 'accept' ? 'ACCEPTED' : action === 'decline' ? 'DECLINED' : 'CANCELLED';
        if (action === 'accept') t.members.push({ id: ++db.nextId, teamId: t.id, studentId: inv.invitedStudentId, role: 'MEMBER' });
        saveDb(db);
        return { invitation: inv };
      }
    }
  }
  if (/^\/teams\/\d+\/members\/\d+$/.test(path) && method === 'DELETE') {
    const parts = path.split('/');
    const team = db.teams.find((t) => t.id === Number(parts[2]));
    team.members = team.members.filter((m) => m.studentId !== Number(parts[4]));
    saveDb(db);
    return { message: 'Removed' };
  }

  // Proposals
  if (path === '/proposals' && method === 'GET') {
    let list = db.proposals.map((p) => hydrateProposal(db, p));
    if (user.role === 'STUDENT') list = list.filter((p) => p.team.members.some((m) => m.studentId === user.studentProfile.id));
    if (user.role === 'COMPANY') list = list.filter((p) => p.challenge.companyId === user.companyProfile.id);
    return { proposals: list };
  }
  if (path === '/proposals' && method === 'POST') {
    const challengeId = Number(body instanceof FormData ? body.get('challengeId') : body.challengeId);
    const teamId = Number(body instanceof FormData ? body.get('teamId') : body.teamId);
    const description = String(body instanceof FormData ? body.get('description') : body.description);
    const isConfidential = String(body instanceof FormData ? body.get('isConfidential') : body.isConfidential) === 'true';
    if (db.proposals.some((p) => p.challengeId === challengeId && p.teamId === teamId)) {
      fail('Your team has already submitted a proposal for this challenge.', 409);
    }
    const prop = { id: ++db.nextId, challengeId, teamId, description, status: 'SUBMITTED', isConfidential, feedback: '', attachments: [], createdAt: new Date().toISOString() };
    db.proposals.unshift(prop);
    saveDb(db);
    return { proposal: hydrateProposal(db, prop) };
  }
  if (/^\/proposals\/\d+\/withdraw$/.test(path)) {
    const p = db.proposals.find((x) => x.id === Number(path.split('/')[2]));
    p.status = 'WITHDRAWN';
    saveDb(db);
    return { proposal: p };
  }
  if (/^\/proposals\/\d+\/evaluate$/.test(path)) {
    const p = db.proposals.find((x) => x.id === Number(path.split('/')[2]));
    p.status = body.status;
    p.feedback = body.feedback || '';
    saveDb(db);
    return { proposal: p };
  }

  // Sponsorships
  if (path === '/sponsorships' && method === 'POST') {
    const offer = { id: ++db.nextId, ...body, status: 'PENDING', createdAt: new Date().toISOString() };
    db.sponsorships.push(offer);
    saveDb(db);
    return { sponsorship: offer };
  }
  if (/^\/sponsorships\/\d+\/(accept|decline|cancel)$/.test(path)) {
    const [, , idStr, action] = path.split('/');
    const offer = db.sponsorships.find((s) => s.id === Number(idStr));
    offer.status = action === 'accept' ? 'ACCEPTED' : action === 'decline' ? 'DECLINED' : 'CANCELLED';
    let project = null;
    if (action === 'accept') {
      const prop = hydrateProposal(db, db.proposals.find((p) => p.id === offer.proposalId));
      project = { id: ++db.nextId, proposalId: offer.proposalId, sponsorshipId: offer.id, title: `${prop.challenge.title} — ${prop.team.name}`, status: 'ACTIVE', completionNotes: '', createdAt: new Date().toISOString(), milestones: [], reviews: [] };
      db.projects.unshift(project);
    }
    saveDb(db);
    return { offer, project };
  }

  // Projects, Milestones & Reviews
  if (path === '/projects' && method === 'GET') {
    let list = db.projects.map((pr) => hydrateProject(db, pr));
    if (user.role === 'STUDENT') list = list.filter((pr) => pr.proposal.team.members.some((m) => m.studentId === user.studentProfile.id));
    if (user.role === 'COMPANY') list = list.filter((pr) => pr.proposal.challenge.companyId === user.companyProfile.id);
    return { projects: list };
  }
  if (/^\/projects\/\d+\/complete$/.test(path)) {
    const pr = db.projects.find((x) => x.id === Number(path.split('/')[2]));
    pr.status = 'COMPLETED';
    pr.completionNotes = body.completionNotes || '';
    saveDb(db);
    return { project: pr };
  }
  if (path === '/milestones' && method === 'POST') {
    const pr = db.projects.find((x) => x.id === Number(body.projectId));
    const ms = { id: ++db.nextId, ...body, status: 'PENDING', submissionNotes: '', deliverableLink: '', reviewNotes: '' };
    pr.milestones.push(ms);
    saveDb(db);
    return { milestone: ms };
  }
  if (/^\/milestones\/\d+$/.test(path) && method === 'PUT') {
    const id = Number(path.split('/')[2]);
    for (const pr of db.projects) {
      const ms = pr.milestones.find((m) => m.id === id);
      if (ms) { Object.assign(ms, body); saveDb(db); return { milestone: ms }; }
    }
  }
  if (/^\/milestones\/\d+\/(submit|review)$/.test(path)) {
    const [, , idStr, action] = path.split('/');
    for (const pr of db.projects) {
      const ms = pr.milestones.find((m) => m.id === Number(idStr));
      if (ms) {
        if (action === 'submit') Object.assign(ms, { status: 'SUBMITTED', ...body });
        else Object.assign(ms, { status: body.status, reviewNotes: body.reviewNotes || '' });
        saveDb(db);
        return { milestone: ms };
      }
    }
  }
  if (path === '/reviews' && method === 'POST') {
    const pr = db.projects.find((x) => x.id === Number(body.projectId));
    const rev = { id: ++db.nextId, projectId: pr.id, reviewerId: user.id, rating: Number(body.rating), comment: body.comment || '' };
    pr.reviews.push(rev);
    saveDb(db);
    return { review: rev };
  }

  // Notifications & Reports
  if (path === '/notifications' && method === 'GET') return { notifications: db.notifications.filter((n) => n.userId === user.id) };
  if (path === '/notifications/read-all') {
    db.notifications.filter((n) => n.userId === user.id).forEach((n) => { n.isRead = true; });
    saveDb(db);
    return { message: 'Done' };
  }
  if (/^\/notifications\/\d+\/read$/.test(path)) {
    const n = db.notifications.find((x) => x.id === Number(path.split('/')[2]));
    if (n) n.isRead = true;
    saveDb(db);
    return { message: 'Done' };
  }
  if (path === '/reports' && method === 'POST') {
    const report = { id: ++db.nextId, reporterId: user.id, reporter: { id: user.id, email: user.email, role: user.role }, ...body, status: 'OPEN', resolutionNotes: '', createdAt: new Date().toISOString() };
    db.reports.unshift(report);
    saveDb(db);
    return { report };
  }

  // Admin
  if (path === '/admin/companies') {
    return { companies: db.users.filter((u) => u.companyProfile).map((u) => ({ ...u.companyProfile, user: { id: u.id, email: u.email, status: u.status } })) };
  }
  if (/^\/admin\/companies\/\d+\/verify$/.test(path)) {
    const cid = Number(path.split('/')[3]);
    const coUser = db.users.find((u) => u.companyProfile?.id === cid);
    coUser.companyProfile.verificationStatus = body.status;
    coUser.companyProfile.verificationNotes = body.notes || '';
    coUser.companyProfile.verifiedAt = new Date().toISOString();
    coUser.companyProfile.verifiedById = user.id;
    pushNotification(db, coUser.id, 'COMPANY_VERIFICATION', `Company ${body.status}`, `Your company was ${body.status.toLowerCase()}.`, '/profile');
    saveDb(db);
    return { company: coUser.companyProfile };
  }
  if (path === '/admin/users') {
    let users = db.users.map(stripPassword);
    if (params.get('role')) users = users.filter((u) => u.role === params.get('role'));
    if (params.get('q')) users = users.filter((u) => u.email.toLowerCase().includes(params.get('q').toLowerCase()));
    return { users };
  }
  if (/^\/admin\/users\/\d+\/status$/.test(path)) {
    const u = db.users.find((x) => x.id === Number(path.split('/')[3]));
    u.status = body.status;
    saveDb(db);
    return { user: stripPassword(u) };
  }
  if (path === '/admin/challenges') return { challenges: db.challenges.map((c) => hydrateChallenge(db, c)) };
  if (/^\/admin\/challenges\/\d+$/.test(path)) {
    const ch = db.challenges.find((c) => c.id === Number(path.split('/')[3]));
    Object.assign(ch, body);
    saveDb(db);
    return { challenge: ch };
  }
  if (path === '/admin/categories' && method === 'GET') return { categories: db.categories };
  if (path === '/admin/categories' && method === 'POST') {
    const cat = { id: ++db.nextId, isActive: true, ...body };
    db.categories.push(cat);
    saveDb(db);
    return { category: cat };
  }
  if (/^\/admin\/categories\/\d+$/.test(path)) {
    const cat = db.categories.find((c) => c.id === Number(path.split('/')[3]));
    Object.assign(cat, body);
    saveDb(db);
    return { category: cat };
  }
  if (path === '/admin/reports') return { reports: db.reports };
  if (/^\/admin\/reports\/\d+$/.test(path)) {
    const r = db.reports.find((x) => x.id === Number(path.split('/')[3]));
    Object.assign(r, body);
    saveDb(db);
    return { report: r };
  }

  fail(`Demo endpoint not found: ${method} ${path}`, 404);
}
