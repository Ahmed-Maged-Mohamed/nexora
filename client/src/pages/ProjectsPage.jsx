import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, Card, ConfirmDialog, EmptyState, Input, Modal, Select, LoadError, Spinner, StatusBadge, Textarea } from '../components/UI.jsx';

// FR-34..38: Sponsored Projects, Milestones, Progress, Approvals, Completion & Reviews
export function ProjectsPage() {
  const { user, showToast } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [msModal, setMsModal] = useState(null); // { projectId, milestone? }
  const [msForm, setMsForm] = useState({ title: '', description: '', dueDate: '', sortOrder: 1 });
  const [submitForms, setSubmitForms] = useState({});
  const [reviewNotes, setReviewNotes] = useState({});
  const [completeModal, setCompleteModal] = useState(null);
  const [completionNotes, setCompletionNotes] = useState('');
  const [projReview, setProjReview] = useState({});

  const load = () => {
    setLoading(true);
    api.get('/projects').then((d) => setProjects(d.projects)).catch((err) => setLoadError(err.message)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openMilestoneModal = (projectId, m = null) => {
    setMsModal({ projectId, id: m?.id || null });
    setMsForm(
      m
        ? { title: m.title, description: m.description, dueDate: new Date(m.dueDate).toISOString().slice(0, 10), sortOrder: m.sortOrder }
        : { title: '', description: '', dueDate: '', sortOrder: 1 }
    );
  };

  const saveMilestone = async (e) => {
    e.preventDefault();
    try {
      if (msModal.id) {
        await api.put(`/milestones/${msModal.id}`, msForm);
        showToast('Milestone updated.');
      } else {
        await api.post('/milestones', { ...msForm, projectId: msModal.projectId });
        showToast('Milestone added.');
      }
      setMsModal(null);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const submitProgress = async (milestoneId) => {
    try {
      const f = submitForms[milestoneId] || {};
      await api.patch(`/milestones/${milestoneId}/submit`, {
        submissionNotes: f.submissionNotes || '',
        deliverableLink: f.deliverableLink || '',
      });
      showToast('Milestone progress submitted.');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const reviewMilestone = async (milestoneId, status) => {
    try {
      await api.patch(`/milestones/${milestoneId}/review`, {
        status,
        reviewNotes: reviewNotes[milestoneId] || '',
      });
      showToast(`Milestone ${status.replace('_', ' ')}.`);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const completeProject = async () => {
    try {
      await api.patch(`/projects/${completeModal.id}/complete`, { completionNotes });
      showToast('Project marked completed!');
      setCompleteModal(null);
      setCompletionNotes('');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const submitReview = async (projectId) => {
    try {
      const r = projReview[projectId] || { rating: 5, comment: '' };
      await api.post('/reviews', { projectId, rating: Number(r.rating || 5), comment: r.comment || '' });
      showToast('Review submitted!');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <Spinner />;
  if (loadError) return <LoadError message={loadError} />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Sponsored Projects & Milestones</h1>

      {projects.length === 0 ? (
        <EmptyState title="No sponsored projects yet" description="Projects appear once a team leader accepts a sponsorship offer." />
      ) : (
        projects.map((p) => {
          const allApproved = p.milestones.length > 0 && p.milestones.every((m) => m.status === 'APPROVED');
          const alreadyReviewed = p.reviews.some((r) => r.reviewerId === user.id);

          return (
            <Card key={p.id} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold">{p.title}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Sponsor: {p.proposal.challenge.company.companyName} • Team: {p.proposal.team.name} • Support: {p.sponsorship.supportType}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={p.status} />
                  {user.role === 'COMPANY' && p.status === 'ACTIVE' && (
                    <>
                      <Button variant="secondary" onClick={() => openMilestoneModal(p.id)}>+ Add Milestone</Button>
                      {allApproved && (
                        <Button variant="success" onClick={() => setCompleteModal(p)}>Complete Project</Button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {p.completionNotes && (
                <p className="rounded-lg bg-indigo-50 p-3 text-xs text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200">
                  <strong>Completion Notes:</strong> {p.completionNotes}
                </p>
              )}

              {/* Milestones List (FR-34..36) */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold">Milestones ({p.milestones.filter((m) => m.status === 'APPROVED').length}/{p.milestones.length} Approved)</h3>
                {p.milestones.length === 0 && <p className="text-xs text-slate-500 dark:text-slate-400">No milestones defined yet.</p>}
                {p.milestones.map((m) => (
                  <div key={m.id} className="rounded-lg border border-slate-200 p-4 space-y-2 dark:border-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-primary">#{m.sortOrder}</span>{' '}
                        <span className="font-semibold">{m.title}</span>
                        <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">Due {new Date(m.dueDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={m.status} />
                        {user.role === 'COMPANY' && p.status === 'ACTIVE' && (
                          <button className="text-xs text-primary hover:underline" onClick={() => openMilestoneModal(p.id, m)}>Edit</button>
                        )}
                      </div>
                    </div>
                    {m.description && <p className="text-xs text-slate-600 dark:text-slate-300">{m.description}</p>}
                    {m.submissionNotes && (
                      <div className="rounded bg-slate-50 p-2 text-xs dark:bg-slate-800/60">
                        <p><strong>Team Submission:</strong> {m.submissionNotes}</p>
                        {m.deliverableLink && <p><strong>Deliverable:</strong> {m.deliverableLink}</p>}
                      </div>
                    )}
                    {m.reviewNotes && (
                      <p className="text-xs text-amber-700 dark:text-amber-300"><strong>Company Review:</strong> {m.reviewNotes}</p>
                    )}

                    {/* Team submits milestone update (FR-35) */}
                    {user.role === 'STUDENT' && p.status === 'ACTIVE' && ['PENDING', 'REVISION_REQUESTED'].includes(m.status) && (
                      <div className="grid gap-2 pt-2 md:grid-cols-2">
                        <Input
                          placeholder="Progress notes..."
                          value={submitForms[m.id]?.submissionNotes || ''}
                          onChange={(e) => setSubmitForms((s) => ({ ...s, [m.id]: { ...s[m.id], submissionNotes: e.target.value } }))}
                        />
                        <Input
                          placeholder="Deliverable URL or reference..."
                          value={submitForms[m.id]?.deliverableLink || ''}
                          onChange={(e) => setSubmitForms((s) => ({ ...s, [m.id]: { ...s[m.id], deliverableLink: e.target.value } }))}
                        />
                        <div className="md:col-span-2">
                          <Button onClick={() => submitProgress(m.id)}>Submit Milestone Update</Button>
                        </div>
                      </div>
                    )}

                    {/* Company reviews submitted milestone (FR-36) */}
                    {user.role === 'COMPANY' && p.status === 'ACTIVE' && m.status === 'SUBMITTED' && (
                      <div className="space-y-2 pt-2">
                        <Input
                          placeholder="Review feedback..."
                          value={reviewNotes[m.id] || ''}
                          onChange={(e) => setReviewNotes((r) => ({ ...r, [m.id]: e.target.value }))}
                        />
                        <div className="flex gap-2">
                          <Button variant="success" onClick={() => reviewMilestone(m.id, 'APPROVED')}>Approve</Button>
                          <Button variant="danger" onClick={() => reviewMilestone(m.id, 'REVISION_REQUESTED')}>Request Revision</Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Reviews on Completed Project (FR-38 & BR-15) */}
              {p.status === 'COMPLETED' && (
                <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <h3 className="text-sm font-bold">Project Reviews</h3>
                  {p.reviews.map((r) => (
                    <div key={r.id} className="rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                      <p className="font-semibold">
                        {r.reviewer.companyProfile?.companyName || r.reviewer.studentProfile?.fullName || r.reviewer.role} — {'★'.repeat(r.rating)} ({r.rating}/5)
                      </p>
                      {r.comment && <p className="mt-1 text-slate-600 dark:text-slate-300">{r.comment}</p>}
                    </div>
                  ))}
                  {!alreadyReviewed && ['STUDENT', 'COMPANY'].includes(user.role) && (
                    <div className="grid gap-2 md:grid-cols-4">
                      <Select
                        value={projReview[p.id]?.rating || 5}
                        onChange={(e) => setProjReview((pr) => ({ ...pr, [p.id]: { ...pr[p.id], rating: e.target.value } }))}
                      >
                        {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                      </Select>
                      <div className="md:col-span-2">
                        <Input
                          placeholder="Write your review..."
                          value={projReview[p.id]?.comment || ''}
                          onChange={(e) => setProjReview((pr) => ({ ...pr, [p.id]: { ...pr[p.id], comment: e.target.value } }))}
                        />
                      </div>
                      <Button onClick={() => submitReview(p.id)}>Submit Review</Button>
                    </div>
                  )}
                </div>
              )}
            </Card>
          );
        })
      )}

      {/* Milestone Add/Edit Modal */}
      <Modal open={Boolean(msModal)} title={msModal?.id ? 'Edit Milestone' : 'Add Milestone'} onClose={() => setMsModal(null)}>
        <form onSubmit={saveMilestone} className="space-y-3">
          <Input label="Title" value={msForm.title} onChange={(e) => setMsForm({ ...msForm, title: e.target.value })} required />
          <Textarea label="Description" value={msForm.description} onChange={(e) => setMsForm({ ...msForm, description: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Due Date" type="date" value={msForm.dueDate} onChange={(e) => setMsForm({ ...msForm, dueDate: e.target.value })} required />
            <Input label="Order" type="number" min={1} value={msForm.sortOrder} onChange={(e) => setMsForm({ ...msForm, sortOrder: Number(e.target.value) })} required />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setMsModal(null)}>Cancel</Button>
            <Button type="submit">Save Milestone</Button>
          </div>
        </form>
      </Modal>

      {/* Complete Project Confirmation (FR-37) */}
      <ConfirmDialog
        open={Boolean(completeModal)}
        title="Complete Project"
        message={
          <div className="space-y-3">
            <p>Mark "{completeModal?.title}" as completed? Both parties will be able to leave reviews.</p>
            <Textarea label="Final Completion Notes" value={completionNotes} onChange={(e) => setCompletionNotes(e.target.value)} />
          </div>
        }
        confirmLabel="Mark Completed"
        onCancel={() => setCompleteModal(null)}
        onConfirm={completeProject}
      />
    </div>
  );
}
