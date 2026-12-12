import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Card, LoadError, Spinner, StatusBadge, buttonClass } from '../components/UI.jsx';
import { SimpleChart } from '../components/SimpleChart.jsx';

// The one thing each role most often comes here to do
const NEXT_STEP = {
  STUDENT: { to: '/challenges', label: 'Find a challenge to apply for' },
  COMPANY: { to: '/company/challenges', label: 'Publish a challenge' },
  ADMIN: { to: '/admin', label: 'Review pending companies' },
};

// Each number opens the page where it can be acted on
const METRIC_LINKS = {
  'My Teams': '/teams',
  'Proposals Sent': '/proposals',
  'Sponsored Projects': '/projects',
  'Unread Alerts': '/notifications',
  'My Challenges': '/company/challenges',
  'Proposals Received': '/proposals',
  'Pending Offers': '/proposals',
  'Total Users': '/admin',
  'Pending Companies': '/admin',
  'Open Challenges': '/challenges',
  'Open Reports': '/admin',
};

// FR-41 & FR-43: Role-specific dashboards from live MySQL data
export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    api.get('/users/dashboard').then(setData).catch((err) => setLoadError(err.message)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (loadError) return <LoadError message={loadError} />;

  const next = NEXT_STEP[user.role];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          {data?.verificationStatus && (
            <p className="mt-1 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              Company verification: <StatusBadge status={data.verificationStatus} />
            </p>
          )}
        </div>
        {next && data?.verificationStatus !== 'PENDING' && (
          <Link to={next.to} className={buttonClass()}>{next.label}</Link>
        )}
      </div>

      {data?.verificationStatus === 'PENDING' && (
        <Card className="border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            Your company account is pending administrator verification. Once approved, you will be able to publish challenges.
          </p>
        </Card>
      )}

      <Card className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
        {(data?.metrics || []).map((m) => {
          const to = METRIC_LINKS[m.label];
          const content = (
            <>
              <span className="block text-3xl font-bold tabular-nums">{m.value}</span>
              <span className="text-sm text-slate-600 dark:text-slate-300">{m.label}</span>
            </>
          );
          return to ? (
            <Link key={m.label} to={to} className="rounded-lg hover:text-primary">{content}</Link>
          ) : (
            <div key={m.label}>{content}</div>
          );
        })}
      </Card>

      {data?.chart && <SimpleChart title={data.chart.title} items={data.chart.items} />}
    </div>
  );
}
