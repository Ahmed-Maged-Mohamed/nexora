import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, Card, EmptyState, LoadError, Spinner } from '../components/UI.jsx';
import { ReportModal } from '../components/ReportModal.jsx';

// FR-05: Public directory of approved companies
export function CompaniesPage() {
  const { user } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reportId, setReportId] = useState(null);

  useEffect(() => {
    api.get('/companies').then((d) => setCompanies(d.companies)).catch((err) => setLoadError(err.message)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (loadError) return <LoadError message={loadError} />;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Approved Industry Companies</h1>
      {companies.length === 0 ? (
        <EmptyState title="No approved companies yet" />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {companies.map((c) => (
            <Card key={c.id} className="flex flex-col justify-between space-y-3">
              <div>
                <h2 className="text-base font-bold">{c.companyName}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{c.industry || 'General'} • {c.location || 'Location N/A'}</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{c.description}</p>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                <span className="font-semibold text-primary">{c._count?.challenges || 0} active challenges</span>
                {user && <Button variant="secondary" onClick={() => setReportId(c.id)} className="text-xs px-2 py-1">Report</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}
      <ReportModal open={Boolean(reportId)} onClose={() => setReportId(null)} targetType="COMPANY" targetId={reportId || 0} />
    </div>
  );
}
