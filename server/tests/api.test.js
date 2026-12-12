import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import request from 'supertest';
import bcrypt from 'bcryptjs';

process.env.NODE_ENV = 'test';

import { createApp } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { assertTransition } from '../src/utils/transitions.js';
import { saveValidatedPdf } from '../src/middleware/upload.js';

const app = createApp();

// Helper: creates a cookie-persisting supertest agent with CSRF token attached
async function makeAgent() {
  const agent = request.agent(app);
  const res = await agent.get('/api/auth/csrf');
  const csrf = res.body.data.csrfToken;
  return { agent, csrf };
}

// ── 1. Always-on Security & Business-Rule Unit Tests ────────────────────────
test('BR-13: State machine enforces SRS Table 23 transitions', () => {
  assert.doesNotThrow(() => assertTransition('Proposal', 'SUBMITTED', 'UNDER_REVIEW'));
  assert.doesNotThrow(() => assertTransition('Proposal', 'UNDER_REVIEW', 'ACCEPTED'));
  assert.throws(() => assertTransition('Proposal', 'ACCEPTED', 'WITHDRAWN'));
  assert.throws(() => assertTransition('Proposal', 'REJECTED', 'ACCEPTED'));
  assert.doesNotThrow(() => assertTransition('Milestone', 'REVISION_REQUESTED', 'SUBMITTED'));
  assert.throws(() => assertTransition('Milestone', 'APPROVED', 'SUBMITTED'));
  assert.throws(() => assertTransition('Project', 'COMPLETED', 'ACTIVE'));
});

test('NFR-04 / BR-14: PDF validator rejects spoofed files and accepts genuine PDFs', async () => {
  // Fake .pdf with plain text bytes (fails magic-bytes %PDF- check)
  await assert.rejects(
    saveValidatedPdf({
      originalname: 'evil.pdf',
      mimetype: 'application/pdf',
      size: 12,
      buffer: Buffer.from('not-a-pdf!!!'),
    }),
    /genuine PDF/
  );

  // Genuine PDF succeeds and writes privately
  const saved = await saveValidatedPdf({
    originalname: 'proposal.pdf',
    mimetype: 'application/pdf',
    size: 16,
    buffer: Buffer.from('%PDF-1.4\n%%EOF\n'),
  });
  assert.equal(saved.originalName, 'proposal.pdf');
  await fs.unlink(saved.storagePath);
});

test('NFR-02 & BR-02: Missing CSRF token and public ADMIN registration are rejected', async () => {
  // Without CSRF token -> 403
  const noCsrf = await request(app)
    .post('/api/auth/register')
    .send({ email: 'x@test.com', password: 'Password123!', role: 'STUDENT', name: 'Test' });
  assert.equal(noCsrf.status, 403);
  assert.equal(noCsrf.body.error.code, 'INVALID_CSRF_TOKEN');

  // Attempting to register as ADMIN -> 400 validation error
  const { agent, csrf } = await makeAgent();
  const adminAttempt = await agent
    .post('/api/auth/register')
    .set('x-csrf-token', csrf)
    .send({ email: 'hacker@test.com', password: 'Password123!', role: 'ADMIN', name: 'Hacker' });
  assert.equal(adminAttempt.status, 400);
  assert.equal(adminAttempt.body.error.code, 'VALIDATION_ERROR');
});

// ── 2. Live MySQL Integration Tests (AC-01 through AC-07) ───────────────────
let dbReady = false;
try {
  await prisma.$queryRaw`SELECT 1`;
  dbReady = true;
} catch {
  dbReady = false;
}

test('AC-01 to AC-07: Full NEXORA workflow against MySQL', { skip: !dbReady && 'MySQL not running locally' }, async () => {
  const tag = Date.now();
  const future = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  // Ensure an internal Admin + active category exist
  const adminEmail = `admin.${tag}@test.local`;
  const adminUser = await prisma.user.create({
    data: { email: adminEmail, passwordHash: await bcrypt.hash('Password123!', 10), role: 'ADMIN' },
  });
  const category = await prisma.category.create({
    data: { name: `Cat-${tag}`, slug: `cat-${tag}`, description: 'Test category' },
  });

  const admin = await makeAgent();
  const company = await makeAgent();
  const leader = await makeAgent();
  const member = await makeAgent();

  // AC-01: Register Company & Students, reject duplicate email & wrong password
  const regCo = await company.agent
    .post('/api/auth/register')
    .set('x-csrf-token', company.csrf)
    .send({ email: `co.${tag}@test.local`, password: 'Password123!', role: 'COMPANY', name: 'Acme Test' });
  assert.equal(regCo.status, 201);

  const dupCo = await company.agent
    .post('/api/auth/register')
    .set('x-csrf-token', company.csrf)
    .send({ email: `co.${tag}@test.local`, password: 'Password123!', role: 'COMPANY', name: 'Acme Dup' });
  assert.equal(dupCo.status, 409);

  await leader.agent
    .post('/api/auth/register')
    .set('x-csrf-token', leader.csrf)
    .send({ email: `lead.${tag}@test.local`, password: 'Password123!', role: 'STUDENT', name: 'Leader One' });
  await member.agent
    .post('/api/auth/register')
    .set('x-csrf-token', member.csrf)
    .send({ email: `mem.${tag}@test.local`, password: 'Password123!', role: 'STUDENT', name: 'Member Two' });

  // AC-04: Unapproved company cannot publish a challenge
  const blockedChallenge = await company.agent
    .post('/api/challenges')
    .set('x-csrf-token', company.csrf)
    .send({
      title: 'Blocked Challenge',
      categoryId: category.id,
      summary: 'Short summary for testing',
      description: 'Longer description for testing challenge creation.',
      deadline: future,
    });
  assert.equal(blockedChallenge.status, 403);

  // Admin logs in and approves company (NFR-18 records verifiedById)
  const adminLogin = await admin.agent
    .post('/api/auth/login')
    .set('x-csrf-token', admin.csrf)
    .send({ email: adminEmail, password: 'Password123!' });
  assert.equal(adminLogin.status, 200);

  const companyProfileId = regCo.body.data.user.companyProfile.id;
  const verified = await admin.agent
    .patch(`/api/admin/companies/${companyProfileId}/verify`)
    .set('x-csrf-token', admin.csrf)
    .send({ status: 'APPROVED', notes: 'Looks valid' });
  assert.equal(verified.status, 200);
  assert.equal(verified.body.data.company.verifiedById, adminUser.id);

  // Approved company publishes challenge
  const createdCh = await company.agent
    .post('/api/challenges')
    .set('x-csrf-token', company.csrf)
    .send({
      title: 'Real Industry Challenge',
      categoryId: category.id,
      summary: 'Build a real prototype for industry.',
      description: 'Detailed requirements for the industry graduation challenge.',
      deadline: future,
      status: 'OPEN',
    });
  assert.equal(createdCh.status, 201);
  const challengeId = createdCh.body.data.challenge.id;

  // Leader creates team and invites member; member accepts
  const teamRes = await leader.agent
    .post('/api/teams')
    .set('x-csrf-token', leader.csrf)
    .send({ name: 'Alpha Team', university: 'Demo Uni', specialization: 'CS', maxSize: 4 });
  assert.equal(teamRes.status, 201);
  const teamId = teamRes.body.data.team.id;

  const invRes = await leader.agent
    .post(`/api/teams/${teamId}/invitations`)
    .set('x-csrf-token', leader.csrf)
    .send({ email: `mem.${tag}@test.local` });
  assert.equal(invRes.status, 201);
  const invId = invRes.body.data.invitation.id;

  const accInv = await member.agent
    .patch(`/api/teams/invitations/${invId}/accept`)
    .set('x-csrf-token', member.csrf);
  assert.equal(accInv.status, 200);

  // AC-05: Non-leader cannot submit proposal
  const nonLeaderProp = await member.agent
    .post('/api/proposals')
    .set('x-csrf-token', member.csrf)
    .send({ challengeId, teamId, description: 'A detailed solution submitted by a non-leader member.' });
  assert.equal(nonLeaderProp.status, 403);

  // Leader submits proposal with valid PDF
  const propRes = await leader.agent
    .post('/api/proposals')
    .set('x-csrf-token', leader.csrf)
    .field('challengeId', String(challengeId))
    .field('teamId', String(teamId))
    .field('description', 'Our team proposes a full-stack architecture using Node and React.')
    .field('isConfidential', 'true')
    .attach('attachment', Buffer.from('%PDF-1.4\n%%EOF\n'), { filename: 'plan.pdf', contentType: 'application/pdf' });
  assert.equal(propRes.status, 201);
  const proposalId = propRes.body.data.proposal.id;

  // Duplicate proposal by same team rejected (BR-06)
  const dupProp = await leader.agent
    .post('/api/proposals')
    .set('x-csrf-token', leader.csrf)
    .send({ challengeId, teamId, description: 'Trying to submit a duplicate proposal for the same challenge.' });
  assert.equal(dupProp.status, 409);

  // AC-06: Accepting proposal creates 0 projects
  const acceptProp = await company.agent
    .patch(`/api/proposals/${proposalId}/evaluate`)
    .set('x-csrf-token', company.csrf)
    .send({ status: 'ACCEPTED', feedback: 'Great approach!' });
  assert.equal(acceptProp.status, 200);
  assert.equal(await prisma.project.count({ where: { proposalId } }), 0);

  // Company creates sponsorship offer -> leader accepts -> creates exactly 1 project
  const offerRes = await company.agent
    .post('/api/sponsorships')
    .set('x-csrf-token', company.csrf)
    .send({ proposalId, supportType: 'Grant', offeredAmount: 10000, terms: 'Summary terms of sponsorship', expiryDate: future });
  assert.equal(offerRes.status, 201);
  const offerId = offerRes.body.data.sponsorship.id;

  const accOffer = await leader.agent
    .patch(`/api/sponsorships/${offerId}/accept`)
    .set('x-csrf-token', leader.csrf);
  assert.equal(accOffer.status, 200);
  const projectId = accOffer.body.data.project.id;
  assert.equal(await prisma.project.count({ where: { proposalId } }), 1);

  // AC-07: Milestone lifecycle (define -> submit -> revision -> resubmit -> approve -> complete -> review)
  const msRes = await company.agent
    .post('/api/milestones')
    .set('x-csrf-token', company.csrf)
    .send({ projectId, title: 'MVP', description: 'First prototype', dueDate: future, sortOrder: 1 });
  assert.equal(msRes.status, 201);
  const milestoneId = msRes.body.data.milestone.id;

  assert.equal(
    (await member.agent.patch(`/api/milestones/${milestoneId}/submit`).set('x-csrf-token', member.csrf)
      .send({ submissionNotes: 'Initial MVP uploaded', deliverableLink: 'https://example.com/mvp' })).status,
    200
  );
  assert.equal(
    (await company.agent.patch(`/api/milestones/${milestoneId}/review`).set('x-csrf-token', company.csrf)
      .send({ status: 'REVISION_REQUESTED', reviewNotes: 'Add unit tests' })).status,
    200
  );
  assert.equal(
    (await member.agent.patch(`/api/milestones/${milestoneId}/submit`).set('x-csrf-token', member.csrf)
      .send({ submissionNotes: 'Added unit tests', deliverableLink: 'https://example.com/mvp-v2' })).status,
    200
  );
  assert.equal(
    (await company.agent.patch(`/api/milestones/${milestoneId}/review`).set('x-csrf-token', company.csrf)
      .send({ status: 'APPROVED', reviewNotes: 'Approved!' })).status,
    200
  );
  assert.equal(
    (await company.agent.patch(`/api/projects/${projectId}/complete`).set('x-csrf-token', company.csrf)
      .send({ completionNotes: 'Well done!' })).status,
    200
  );
  assert.equal(
    (await leader.agent.post('/api/reviews').set('x-csrf-token', leader.csrf)
      .send({ projectId, rating: 5, comment: 'Great mentorship!' })).status,
    201
  );

  // AC-03 & BR-16: Admin suspends member -> blocked immediately; admin cannot suspend self
  const selfSuspend = await admin.agent
    .patch(`/api/admin/users/${adminUser.id}/status`)
    .set('x-csrf-token', admin.csrf)
    .send({ status: 'SUSPENDED' });
  assert.equal(selfSuspend.status, 400);

  const memberUser = await prisma.user.findUnique({ where: { email: `mem.${tag}@test.local` } });
  await admin.agent
    .patch(`/api/admin/users/${memberUser.id}/status`)
    .set('x-csrf-token', admin.csrf)
    .send({ status: 'SUSPENDED' });
  const blockedReq = await member.agent.get('/api/projects');
  assert.equal(blockedReq.status, 403);
  assert.equal(blockedReq.body.error.code, 'ACCOUNT_SUSPENDED');
});

test.after(async () => {
  await prisma.$disconnect();
});
