import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { Button, Card, Spinner, StatusBadge } from '../components/UI.jsx';

const FAQ = [
  {
    q: 'Who can publish challenges on NEXORA?',
    a: 'Only companies verified and approved by platform administrators can publish challenges.',
  },
  {
    q: 'Can an individual student submit a proposal?',
    a: 'Students form a team first, and the team leader submits one proposal per open challenge.',
  },
  {
    q: 'Does accepting a proposal automatically start a sponsored project?',
    a: 'No. Accepting a proposal and offering/accepting sponsorship are separate steps.',
  },
  {
    q: 'Are online payments processed inside NEXORA?',
    a: 'No. Sponsorship summaries are recorded on NEXORA while funding is arranged directly between company and team.',
  },
];

// FR-01 & FR-02: Landing page with live DB stats, featured items, benefits, and FAQ
export function LandingPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/public/overview').then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const stats = data?.stats || { challenges: 0, verifiedCompanies: 0, teams: 0, sponsoredProjects: 0 };

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent p-8 text-white md:p-12">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
          University Graduation Projects × Industry Challenges
        </p>
        <h1 className="mt-2 max-w-2xl text-3xl font-bold md:text-5xl">
          Turn Real Company Problems Into Sponsored Graduation Projects
        </h1>
        <p className="mt-4 max-w-2xl text-sm text-white/90 md:text-base">
          Verified companies publish practical challenges. Student teams propose innovative solutions, receive sponsorship offers, and deliver through tracked milestones.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/challenges"><Button className="bg-white text-primary hover:bg-slate-100">Explore Challenges</Button></Link>
          <Link to="/register"><Button className="bg-slate-900/30 text-white hover:bg-slate-900/50">Get Started</Button></Link>
        </div>
      </section>

      {/* Live Stats (FR-02) */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: 'Open Challenges', value: stats.challenges },
          { label: 'Verified Companies', value: stats.verifiedCompanies },
          { label: 'Student Teams', value: stats.teams },
          { label: 'Sponsored Projects', value: stats.sponsoredProjects },
        ].map((s) => (
          <Card key={s.label} className="text-center">
            <p className="text-3xl font-bold text-primary">{s.value}</p>
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</p>
          </Card>
        ))}
      </section>

      {/* How it works */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">How NEXORA Works</h2>
        <div className="grid gap-4 md:grid-cols-4">
          {[
            ['1. Verify & Publish', 'Approved companies publish real technical or business challenges.'],
            ['2. Form a Team', 'Students create teams, invite peers, and submit a PDF-backed proposal.'],
            ['3. Offer Sponsorship', 'Companies accept promising proposals and send sponsorship offers.'],
            ['4. Track Milestones', 'Once accepted, teams deliver milestones until completion and review.'],
          ].map(([title, desc]) => (
            <Card key={title}>
              <h3 className="font-bold text-primary">{title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <h3 className="text-lg font-bold text-primary">For University Students</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
            <li>Solve real industry problems instead of fictional class topics.</li>
            <li>Collaborate in structured graduation teams with milestone tracking.</li>
            <li>Receive mentorship, grants, or sponsorship directly from companies.</li>
          </ul>
        </Card>
        <Card>
          <h3 className="text-lg font-bold text-secondary">For Industry Companies</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
            <li>Explore fresh engineering solutions without pulling core staff away.</li>
            <li>Evaluate confidential proposals privately and securely.</li>
            <li>Spot graduating talent early through real milestone deliverables.</li>
          </ul>
        </Card>
      </section>

      {/* Featured Challenges */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Featured Challenges</h2>
          <Link to="/challenges" className="text-sm font-medium text-primary hover:underline">View all →</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {(data?.featuredChallenges || []).map((c) => (
            <Card key={c.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-secondary">{c.category?.name}</span>
                  <StatusBadge status={c.status} />
                </div>
                <h3 className="mt-2 text-base font-bold">{c.title}</h3>
                <p className="mt-1 text-xs text-slate-500">{c.company?.companyName}</p>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{c.summary}</p>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                <span>Due {new Date(c.deadline).toLocaleDateString()}</span>
                <Link to={`/challenges/${c.id}`} className="font-semibold text-primary hover:underline">Details →</Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Featured Companies */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Verified Companies</h2>
          <Link to="/companies" className="text-sm font-medium text-primary hover:underline">Directory →</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {(data?.featuredCompanies || []).map((co) => (
            <Card key={co.id}>
              <h3 className="font-bold">{co.companyName}</h3>
              <p className="text-xs text-slate-500">{co.industry} • {co.location}</p>
              <p className="mt-2 text-xs font-medium text-primary">{co._count?.challenges || 0} open challenges</p>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Frequently Asked Questions</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {FAQ.map((item) => (
            <Card key={item.q}>
              <h3 className="font-semibold">{item.q}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.a}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
