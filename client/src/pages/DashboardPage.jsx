import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Card, Spinner, StatusBadge } from '../components/UI.jsx';
import { SimpleChart } from '../components/SimpleChart.jsx';

// FR-41 & FR-43: Role-specific dashboards from live MySQL data
export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/dashboard').then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{user.role} Dashboard</h1>
        {data?.verificationStatus && (
          <div className="flex items-center gap-2 text-sm">
            <span>Verification:</span>
            <StatusBadge status={data.verificationStatus} />
          </div>
        )}
      </div>

      {data?.verificationStatus === 'PENDING' && (
        <Card className="border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            Your company account is pending administrator verification. Once approved, you will be able to publish challenges.
          </p>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {(data?.metrics || []).map((m) => (
          <Card key={m.label}>
            <p className="text-xs text-slate-500">{m.label}</p>
            <p className="mt-1 text-3xl font-bold text-primary">{m.value}</p>
          </Card>
        ))}
      </div>

      {data?.chart && <SimpleChart title={data.chart.title} items={data.chart.items} />}
    </div>
  );
}
