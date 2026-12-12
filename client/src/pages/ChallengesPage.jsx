import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { Button, Card, EmptyState, Input, Select, Spinner, StatusBadge } from '../components/UI.jsx';

// FR-04 & FR-21: Search, filter, sort, and paginate public challenges
export function ChallengesPage() {
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState({ items: [], pagination: { page: 1, pages: 1, total: 0 } });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    q: '',
    categoryId: '',
    status: '',
    skill: '',
    hasBudget: false,
    sort: 'newest',
    page: 1,
  });

  useEffect(() => {
    api.get('/categories').then((d) => setCategories(d.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.q) params.set('q', filters.q);
    if (filters.categoryId) params.set('categoryId', filters.categoryId);
    if (filters.status) params.set('status', filters.status);
    if (filters.skill) params.set('skill', filters.skill);
    if (filters.hasBudget) params.set('hasBudget', 'true');
    params.set('sort', filters.sort);
    params.set('page', String(filters.page));

    setLoading(true);
    api
      .get(`/challenges?${params.toString()}`)
      .then(setResult)
      .finally(() => setLoading(false));
  }, [filters]);

  const setFilter = (patch) => setFilters((f) => ({ ...f, ...patch, page: 1 }));

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Explore Industry Challenges</h1>

      <Card className="grid gap-3 md:grid-cols-6">
        <Input placeholder="Search keyword..." value={filters.q} onChange={(e) => setFilter({ q: e.target.value })} />
        <Select value={filters.categoryId} onChange={(e) => setFilter({ categoryId: e.target.value })}>
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Select value={filters.status} onChange={(e) => setFilter({ status: e.target.value })}>
          <option value="">Open & Closed</option>
          <option value="OPEN">Open Only</option>
          <option value="CLOSED">Closed Only</option>
        </Select>
        <Input placeholder="Skill (e.g. React)" value={filters.skill} onChange={(e) => setFilter({ skill: e.target.value })} />
        <Select value={filters.sort} onChange={(e) => setFilter({ sort: e.target.value })}>
          <option value="newest">Newest</option>
          <option value="deadline">Soonest Deadline</option>
          <option value="budget">Highest Budget</option>
        </Select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={filters.hasBudget} onChange={(e) => setFilter({ hasBudget: e.target.checked })} />
          Has budget
        </label>
      </Card>

      {loading ? (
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
                    <span className="text-xs font-semibold text-secondary">{c.category?.name}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <h2 className="mt-2 text-base font-bold">{c.title}</h2>
                  <p className="text-xs text-slate-500">{c.company?.companyName}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{c.summary}</p>
                  {c.requiredSkills && <p className="mt-2 text-xs text-slate-500">Skills: {c.requiredSkills}</p>}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <span>{c._count?.proposals || 0} proposals • Due {new Date(c.deadline).toLocaleDateString()}</span>
                  <Link to={`/challenges/${c.id}`} className="font-semibold text-primary hover:underline">View →</Link>
                </div>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Page {result.pagination.page} of {result.pagination.pages} ({result.pagination.total} total)
            </span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                disabled={filters.page <= 1}
                onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                disabled={filters.page >= result.pagination.pages}
                onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
