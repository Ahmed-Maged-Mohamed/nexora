import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api.js';
import { Button, Card, DueDate, EmptyState, Input, LoadError, Select, Spinner, StatusBadge } from '../components/UI.jsx';

// FR-04 & FR-21: Search, filter, sort, and paginate public challenges.
// The filters live in the URL (?q=...&sort=...), so Back, refresh and shared links keep them.
export function ChallengesPage() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState({ items: [], pagination: { page: 1, pages: 1, total: 0 } });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const page = Number(params.get('page') || 1);

  useEffect(() => {
    api.get('/categories').then((d) => setCategories(d.categories)).catch(() => {});
  }, []);

  // Wait 300 ms after the last change so typing a search sends one request, not one per letter
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      api
        .get(`/challenges?${params.toString()}`)
        .then((data) => { setResult(data); setLoadError(''); })
        .catch((err) => setLoadError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [params]);

  // Any filter change goes back to page 1; empty values are removed from the URL
  const setFilter = (patch) => {
    const next = new URLSearchParams(params);
    next.delete('page');
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Explore Industry Challenges</h1>

      <Card className="grid grid-cols-2 gap-3 md:grid-cols-6">
        <div className="col-span-2 md:col-span-1">
          <Input aria-label="Search challenges" placeholder="Search keyword..."
            value={params.get('q') || ''} onChange={(e) => setFilter({ q: e.target.value })} />
        </div>
        <Select aria-label="Category" value={params.get('categoryId') || ''} onChange={(e) => setFilter({ categoryId: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Select aria-label="Status" value={params.get('status') || ''} onChange={(e) => setFilter({ status: e.target.value })}>
          <option value="">Open & closed</option>
          <option value="OPEN">Open only</option>
          <option value="CLOSED">Closed only</option>
        </Select>
        <Input aria-label="Required skill" placeholder="Skill (e.g. React)"
          value={params.get('skill') || ''} onChange={(e) => setFilter({ skill: e.target.value })} />
        <Select aria-label="Sort by" value={params.get('sort') || 'newest'} onChange={(e) => setFilter({ sort: e.target.value })}>
          <option value="newest">Newest</option>
          <option value="deadline">Soonest deadline</option>
          <option value="budget">Highest budget</option>
        </Select>
        <label className="col-span-2 flex items-center gap-2 text-sm md:col-span-1">
          <input type="checkbox" checked={params.get('hasBudget') === 'true'}
            onChange={(e) => setFilter({ hasBudget: e.target.checked ? 'true' : '' })} />
          Has budget
        </label>
      </Card>

      {loadError ? (
        <LoadError message={loadError} />
      ) : loading ? (
        <Spinner />
      ) : result.items.length === 0 ? (
        <EmptyState title="No challenges found" description="Try adjusting your search or filters." />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {result.items.map((c) => (
              <Card key={c.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{c.category?.name}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <h2 className="mt-2 text-base font-bold">{c.title}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{c.company?.companyName}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{c.summary}</p>
                  {c.requiredSkills && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Skills: {c.requiredSkills}</p>}
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <span>
                    <DueDate date={c.deadline} /> · {c._count?.proposals || 0} proposal{c._count?.proposals === 1 ? '' : 's'}
                  </span>
                  <Link to={`/challenges/${c.id}`} className="shrink-0 font-semibold text-primary hover:underline">View →</Link>
                </div>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Page {result.pagination.page} of {result.pagination.pages} ({result.pagination.total} total)
            </span>
            <div className="flex gap-2">
              <Button variant="secondary" disabled={page <= 1} onClick={() => setFilter({ page: String(page - 1) })}>
                Previous
              </Button>
              <Button variant="secondary" disabled={page >= result.pagination.pages} onClick={() => setFilter({ page: String(page + 1) })}>
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
