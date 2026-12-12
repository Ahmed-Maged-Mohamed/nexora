import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, Card, ConfirmDialog, EmptyState, ErrorBanner, Input, Select, Spinner, StatusBadge, Textarea } from '../components/UI.jsx';

const EMPTY_FORM = {
  title: '',
  categoryId: '',
  summary: '',
  description: '',
  deliverables: '',
  requiredSkills: '',
  difficulty: 'INTERMEDIATE',
  visibility: 'PUBLIC',
  deadline: '',
  budgetMin: '',
  budgetMax: '',
  teamSize: '',
  status: 'OPEN',
};

// FR-18..20: Approved company creates, edits, closes, reopens, and archives its challenges
export function CompanyChallengesPage() {
  const { user, showToast } = useAuth();
  const [challenges, setChallenges] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);

  const isApproved = user.companyProfile?.verificationStatus === 'APPROVED';

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/challenges?mine=true&limit=50'), api.get('/categories')])
      .then(([ch, cat]) => {
        setChallenges(ch.items);
        setCategories(cat.categories);
        setForm((f) => ({ ...f, categoryId: f.categoryId || String(cat.categories[0]?.id || '') }));
      })
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        categoryId: Number(form.categoryId),
        budgetMin: form.budgetMin ? Number(form.budgetMin) : null,
        budgetMax: form.budgetMax ? Number(form.budgetMax) : null,
        teamSize: form.teamSize ? Number(form.teamSize) : null,
      };
      if (editingId) {
        await api.put(`/challenges/${editingId}`, payload);
        showToast('Challenge updated.');
      } else {
        await api.post('/challenges', payload);
        showToast('Challenge created.');
      }
      setEditingId(null);
      setForm({ ...EMPTY_FORM, categoryId: String(categories[0]?.id || '') });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (c) => {
    setEditingId(c.id);
    setForm({
      title: c.title,
      categoryId: String(c.categoryId),
      summary: c.summary,
      description: c.description,
      deliverables: c.deliverables || '',
      requiredSkills: c.requiredSkills || '',
      difficulty: c.difficulty,
      visibility: c.visibility,
      deadline: new Date(c.deadline).toISOString().slice(0, 10),
      budgetMin: c.budgetMin ?? '',
      budgetMax: c.budgetMax ?? '',
      teamSize: c.teamSize ?? '',
      status: c.status === 'DRAFT' ? 'DRAFT' : 'OPEN',
    });
  };

  const changeStatus = async (id, status) => {
    try {
      await api.patch(`/challenges/${id}/status`, { status });
      showToast(`Challenge marked ${status}.`);
      setConfirmAction(null);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Manage Company Challenges</h1>

      {!isApproved ? (
        <Card className="border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            Only approved companies can create or publish challenges (current status: <strong>{user.companyProfile?.verificationStatus}</strong>).
          </p>
        </Card>
      ) : (
        <Card>
          <h2 className="mb-3 text-lg font-bold">{editingId ? 'Edit Challenge' : 'Publish a New Challenge'}</h2>
          <form onSubmit={submit} className="grid gap-3 md:grid-cols-2">
            <div className="md:col-span-2"><ErrorBanner message={error} /></div>
            <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <Select label="Category" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <div className="md:col-span-2">
              <Input label="Short Summary" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} required />
            </div>
            <div className="md:col-span-2">
              <Textarea label="Full Description" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            </div>
            <Input label="Expected Deliverables" value={form.deliverables} onChange={(e) => setForm({ ...form, deliverables: e.target.value })} />
            <Input label="Required Skills (comma-separated)" value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} />
            <Select label="Difficulty" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </Select>
            <Select label="Visibility" value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value })}>
              <option value="PUBLIC">Public</option>
              <option value="REGISTERED_ONLY">Registered Users Only</option>
            </Select>
            <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} required />
            {!editingId && (
              <Select label="Initial Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="OPEN">Publish Immediately (OPEN)</option>
                <option value="DRAFT">Save as Draft</option>
              </Select>
            )}
            <Input label="Min Budget (optional)" type="number" value={form.budgetMin} onChange={(e) => setForm({ ...form, budgetMin: e.target.value })} />
            <Input label="Max Budget (optional)" type="number" value={form.budgetMax} onChange={(e) => setForm({ ...form, budgetMax: e.target.value })} />
            <Input label="Suggested Team Size" type="number" value={form.teamSize} onChange={(e) => setForm({ ...form, teamSize: e.target.value })} />
            <div className="md:col-span-2 flex gap-2">
              <Button type="submit">{editingId ? 'Save Changes' : 'Create Challenge'}</Button>
              {editingId && (
                <Button type="button" variant="secondary" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>
                  Cancel Edit
                </Button>
              )}
            </div>
          </form>
        </Card>
      )}

      {challenges.length === 0 ? (
        <EmptyState title="No challenges created yet" />
      ) : (
        <div className="space-y-3">
          {challenges.map((c) => (
            <Card key={c.id} className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold">{c.title}</h3>
                  <StatusBadge status={c.status} />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {c.category?.name} • Due {new Date(c.deadline).toLocaleDateString()} • {c._count?.proposals || 0} proposals
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {c.status !== 'ARCHIVED' && <Button variant="secondary" onClick={() => startEdit(c)}>Edit</Button>}
                {c.status === 'DRAFT' && <Button variant="success" onClick={() => changeStatus(c.id, 'OPEN')}>Publish</Button>}
                {c.status === 'OPEN' && <Button variant="secondary" onClick={() => changeStatus(c.id, 'CLOSED')}>Close</Button>}
                {c.status === 'CLOSED' && <Button variant="success" onClick={() => changeStatus(c.id, 'OPEN')}>Reopen</Button>}
                {['OPEN', 'CLOSED'].includes(c.status) && (
                  <Button variant="danger" onClick={() => setConfirmAction({ id: c.id, status: 'ARCHIVED', title: c.title })}>Archive</Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title="Archive Challenge"
        message={`Archive "${confirmAction?.title}"? Archived challenges cannot be reopened or edited.`}
        confirmLabel="Archive"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => changeStatus(confirmAction.id, confirmAction.status)}
      />
    </div>
  );
}
