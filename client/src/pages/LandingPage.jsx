import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { Card, DueDate, LoadError, Spinner, StatusBadge, buttonClass } from '../components/UI.jsx';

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

const STEPS = [
  ['Verify & publish', 'Approved companies publish real technical or business challenges.'],
  ['Form a team', 'Students create teams, invite peers, and submit a PDF-backed proposal.'],
  ['Offer sponsorship', 'Companies accept promising proposals and send sponsorship offers.'],
  ['Track milestones', 'Once accepted, teams deliver milestones until completion and review.'],
];

// "1 verified company", "2 verified companies"
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// FR-01 & FR-02: Landing page with live DB stats, featured items, benefits, and FAQ
export function LandingPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    api.get('/public/overview').then(setData).catch((err) => setLoadError(err.message)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const stats = data?.stats;
  const challenges = data?.featuredChallenges || [];
  const spotlight = challenges[0];

  return (
    <div className="mx-auto max-w-6xl space-y-16 pb-8">
      {/* Hero: the pitch on the left, a real open challenge on the right */}
      <section className="grid gap-8 pt-4 md:grid-cols-[1.3fr_1fr] md:items-center md:pt-10">
        <div>
          <h1 className="text-4xl font-bold leading-tight md:text-5xl">
            Turn real company problems into sponsored graduation projects
          </h1>
          <p className="mt-4 max-w-xl text-slate-600 dark:text-slate-300">
            Verified companies publish practical challenges. Student teams propose solutions, receive sponsorship offers, and deliver through tracked milestones.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/challenges" className={buttonClass('primary', 'px-5 py-2.5')}>Explore challenges</Link>
            <Link to="/register" className={buttonClass('secondary', 'px-5 py-2.5')}>Create an account</Link>
          </div>
          {/* FR-02 live stats, as one line instead of four cards */}
          {stats && (
            <p className="mt-6 text-sm text-slate-600 tabular-nums dark:text-slate-300">
              {count(stats.challenges, 'open challenge', 'open challenges')} · {count(stats.verifiedCompanies, 'verified company', 'verified companies')} ·{' '}
              {count(stats.teams, 'student team', 'student teams')} · {count(stats.sponsoredProjects, 'sponsored project', 'sponsored projects')}
            </p>
          )}
        </div>

        {spotlight && (
          <Card className="border-l-4 border-l-primary">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Open now · {spotlight.category?.name}</span>
              <StatusBadge status={spotlight.status} />
            </div>
            <h2 className="mt-3 text-xl font-bold">{spotlight.title}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{spotlight.company?.companyName}</p>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{spotlight.summary}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
              <DueDate date={spotlight.deadline} />
              <Link to={`/challenges/${spotlight.id}`} className="font-semibold text-primary hover:underline">Read the brief →</Link>
            </div>
          </Card>
        )}
      </section>

      {loadError && <LoadError message={loadError} />}

      {/* How it works: a numbered list, not four cards */}
      <section>
        <h2 className="text-2xl font-bold">How NEXORA works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-4">
          {STEPS.map(([title, desc], i) => (
            <li key={title} className="border-t-2 border-slate-200 pt-4 dark:border-slate-800">
              <span className="font-heading text-sm font-bold text-primary tabular-nums">0{i + 1}</span>
              <h3 className="mt-1 font-bold">{title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Benefits */}
      <section className="grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-lg font-bold">For university students</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
            <li>Solve real industry problems instead of fictional class topics.</li>
            <li>Collaborate in structured graduation teams with milestone tracking.</li>
            <li>Receive mentorship, grants, or sponsorship directly from companies.</li>
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-bold">For industry companies</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
            <li>Explore fresh engineering solutions without pulling core staff away.</li>
            <li>Evaluate confidential proposals privately and securely.</li>
            <li>Spot graduating talent early through real milestone deliverables.</li>
          </ul>
        </div>
      </section>

      {/* Featured Challenges (the first one is already in the hero) */}
      {challenges.length > 1 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">More open challenges</h2>
            <Link to="/challenges" className="text-sm font-medium text-primary hover:underline">View all →</Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {challenges.slice(1).map((c) => (
              <Card key={c.id} className="flex flex-col justify-between">
                <div>
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{c.category?.name}</span>
                  <h3 className="mt-2 text-base font-bold">{c.title}</h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{c.company?.companyName}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{c.summary}</p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 text-xs">
                  <DueDate date={c.deadline} />
                  <Link to={`/challenges/${c.id}`} className="shrink-0 font-semibold text-primary hover:underline">Details →</Link>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Verified companies */}
      {data?.featuredCompanies?.length > 0 && (
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Verified companies</h2>
            <Link to="/companies" className="text-sm font-medium text-primary hover:underline">Directory →</Link>
          </div>
          <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {data.featuredCompanies.map((co) => (
              <li key={co.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <span>
                  <span className="font-semibold">{co.companyName}</span>
                  <span className="ml-2 text-sm text-slate-500 dark:text-slate-400">{co.industry} · {co.location}</span>
                </span>
                <span className="text-sm text-slate-600 dark:text-slate-300">
                  {count(co._count?.challenges || 0, 'open challenge', 'open challenges')}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* FAQ: native <details> so each answer opens and closes without any JavaScript */}
      <section>
        <h2 className="text-2xl font-bold">Frequently asked questions</h2>
        <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {FAQ.map((item) => (
            <details key={item.q} className="py-3">
              <summary className="cursor-pointer font-semibold">{item.q}</summary>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
