import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, Card, ConfirmDialog, Input, Select, Spinner, StatusBadge } from '../components/UI.jsx';

// FR-44..48: Admin Panel (Verify Companies, Users, Challenge Moderation, Categories, Reports)
export function AdminPage() {
  const { user, showToast } = useAuth();
  const [tab, setTab] = useState('companies');
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reports, setReports] = useState([]);
  const [notes, setNotes] = useState({});
  const [userFilter, setUserFilter] = useState({ q: '', role: '' });
  const [catForm, setCatForm] = useState({ name: '', slug: '', description: '' });
  const [confirmSuspend, setConfirmSuspend] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/admin/companies'),
      api.get(`/admin/users?q=${encodeURIComponent(userFilter.q)}&role=${userFilter.role}`),
      api.get('/admin/challenges'),
      api.get('/admin/categories'),
      api.get('/admin/reports'),
    ])
      .then(([co, us, ch, ca, rp]) => {
        setCompanies(co.companies);
        setUsers(us.users);
        setChallenges(ch.challenges);
        setCategories(ca.categories);
        setReports(rp.reports);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [userFilter.q, userFilter.role]);

  const verifyCompany = async (id, status) => {
    try {
      await api.patch(`/admin/companies/${id}/verify`, { status, notes: notes[`co-${id}`] || '' });
      showToast(`Company ${status.toLowerCase()}.`);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const setUserStatus = async (id, status) => {
    try {
      await api.patch(`/admin/users/${id}/status`, { status });
      showToast(`User marked ${status}.`);
      setConfirmSuspend(null);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const moderateChallenge = async (id, patch) => {
    try {
      await api.patch(`/admin/challenges/${id}`, patch);
      showToast('Challenge updated.');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const createCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', catForm);
      setCatForm({ name: '', slug: '', description: '' });
      showToast('Category created.');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleCategory = async (cat) => {
    await api.put(`/admin/categories/${cat.id}`, { isActive: !cat.isActive });
    showToast('Category status updated.');
    load();
  };

  const updateReport = async (id, status) => {
    await api.patch(`/admin/reports/${id}`, { status, resolutionNotes: notes[`rp-${id}`] || '' });
    showToast(`Report marked ${status}.`);
    load();
  };

  const tabs = [
    ['companies', `Companies (${companies.filter((c) => c.verificationStatus === 'PENDING').length} pending)`],
    ['users', `Users (${users.length})`],
    ['challenges', `Challenges (${challenges.length})`],
    ['categories', `Categories (${categories.length})`],
    ['reports', `Reports (${reports.filter((r) => r.status === 'OPEN').length} open)`],
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Administration Panel</h1>

      <div className="flex flex-wrap gap-2">
        {tabs.map(([id, label]) => (
          <Button key={id} variant={tab === id ? 'primary' : 'secondary'} onClick={() => setTab(id)} className="text-xs">
            {label}
          </Button>
        ))}
      </div>

      {loading ? <Spinner /> : (
        <>
          {/* FR-45: Company Verifications */}
          {tab === 'companies' && (
            <div className="space-y-3">
              {companies.map((c) => (
                <Card key={c.id} className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-bold">{c.companyName}</h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{c.user.email} • {c.industry} • Reg: {c.registrationRef || 'N/A'}</p>
                    </div>
                    <StatusBadge status={c.verificationStatus} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Input
                      placeholder="Verification notes (optional)..."
                      value={notes[`co-${c.id}`] || ''}
                      onChange={(e) => setNotes((n) => ({ ...n, [`co-${c.id}`]: e.target.value }))}
                      className="max-w-sm"
                    />
                    <Button variant="success" onClick={() => verifyCompany(c.id, 'APPROVED')}>Approve</Button>
                    <Button variant="danger" onClick={() => verifyCompany(c.id, 'REJECTED')}>Reject</Button>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* FR-44: Users */}
          {tab === 'users' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Input placeholder="Filter by email..." value={userFilter.q} onChange={(e) => setUserFilter({ ...userFilter, q: e.target.value })} className="max-w-xs" />
                <Select value={userFilter.role} onChange={(e) => setUserFilter({ ...userFilter, role: e.target.value })} className="max-w-xs">
                  <option value="">All Roles</option>
                  <option value="STUDENT">Student</option>
                  <option value="COMPANY">Company</option>
                  <option value="ADMIN">Admin</option>
                </Select>
              </div>
              {users.map((u) => (
                <Card key={u.id} className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm">{u.email} ({u.role})</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{u.studentProfile?.fullName || u.companyProfile?.companyName || 'Administrator'}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={u.status} />
                    {u.role !== 'ADMIN' && u.id !== user.id && (
                      u.status === 'ACTIVE' ? (
                        <Button variant="danger" className="text-xs" onClick={() => setConfirmSuspend(u)}>Suspend</Button>
                      ) : (
                        <Button variant="success" className="text-xs" onClick={() => setUserStatus(u.id, 'ACTIVE')}>Reactivate</Button>
                      )
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* FR-46: Challenge Moderation */}
          {tab === 'challenges' && (
            <div className="space-y-3">
              {challenges.map((c) => (
                <Card key={c.id} className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm">{c.title} {c.isFeatured && '⭐'}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{c.company.companyName} • {c.category.name}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={c.status} />
                    <Button variant="secondary" className="text-xs" onClick={() => moderateChallenge(c.id, { isFeatured: !c.isFeatured })}>
                      {c.isFeatured ? 'Unfeature' : 'Feature'}
                    </Button>
                    {c.status === 'OPEN' && (
                      <Button variant="secondary" className="text-xs" onClick={() => moderateChallenge(c.id, { status: 'CLOSED' })}>Close</Button>
                    )}
                    {['OPEN', 'CLOSED'].includes(c.status) && (
                      <Button variant="danger" className="text-xs" onClick={() => moderateChallenge(c.id, { status: 'ARCHIVED' })}>Archive</Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* FR-47: Categories */}
          {tab === 'categories' && (
            <div className="space-y-4">
              <Card>
                <form onSubmit={createCategory} className="grid gap-2 md:grid-cols-4">
                  <Input placeholder="Name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required />
                  <Input placeholder="slug-like-this" value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} required />
                  <Input placeholder="Description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
                  <Button type="submit">Add Category</Button>
                </form>
              </Card>
              {categories.map((cat) => (
                <Card key={cat.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{cat.name} <span className="text-xs text-slate-500 dark:text-slate-400">({cat.slug})</span></p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{cat.description}</p>
                  </div>
                  <Button variant="secondary" className="text-xs" onClick={() => toggleCategory(cat)}>
                    {cat.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                </Card>
              ))}
            </div>
          )}

          {/* FR-48: Reports */}
          {tab === 'reports' && (
            <div className="space-y-3">
              {reports.map((r) => (
                <Card key={r.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm">{r.targetType} #{r.targetId} — {r.reason}</p>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">By {r.reporter.email}: {r.description}</p>
                  <div className="flex flex-wrap gap-2">
                    <Input
                      placeholder="Resolution notes..."
                      value={notes[`rp-${r.id}`] ?? r.resolutionNotes}
                      onChange={(e) => setNotes((n) => ({ ...n, [`rp-${r.id}`]: e.target.value }))}
                      className="max-w-sm"
                    />
                    <Button variant="secondary" className="text-xs" onClick={() => updateReport(r.id, 'UNDER_REVIEW')}>Under Review</Button>
                    <Button variant="success" className="text-xs" onClick={() => updateReport(r.id, 'RESOLVED')}>Resolve</Button>
                    <Button variant="danger" className="text-xs" onClick={() => updateReport(r.id, 'DISMISSED')}>Dismiss</Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmSuspend)}
        title="Suspend User Account"
        message={`Suspend ${confirmSuspend?.email}? They will immediately be blocked from all protected operations.`}
        confirmLabel="Suspend"
        onCancel={() => setConfirmSuspend(null)}
        onConfirm={() => setUserStatus(confirmSuspend.id, 'SUSPENDED')}
      />
    </div>
  );
}
