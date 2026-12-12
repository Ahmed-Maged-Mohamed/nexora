import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, Card, ConfirmDialog, EmptyState, Input, Modal, LoadError, Spinner, StatusBadge, Textarea } from '../components/UI.jsx';

// FR-25..33: Proposals (evaluation, withdrawal, PDF download) & Sponsorship Offers
export function ProposalsPage() {
  const { user, showToast } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [feedbackMap, setFeedbackMap] = useState({});
  const [offerModal, setOfferModal] = useState(null);
  const [offerForm, setOfferForm] = useState({ supportType: '', offeredAmount: '', terms: '', expiryDate: '' });
  const [confirmState, setConfirmState] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/proposals').then((d) => setProposals(d.proposals)).catch((err) => setLoadError(err.message)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const evaluate = async (id, status) => {
    try {
      await api.patch(`/proposals/${id}/evaluate`, { status, feedback: feedbackMap[id] || '' });
      showToast(`Proposal marked ${status.replace('_', ' ')}.`);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const withdraw = async (id) => {
    try {
      await api.patch(`/proposals/${id}/withdraw`);
      showToast('Proposal withdrawn.');
      setConfirmState(null);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const sendOffer = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sponsorships', {
        proposalId: offerModal.id,
        supportType: offerForm.supportType,
        offeredAmount: offerForm.offeredAmount ? Number(offerForm.offeredAmount) : null,
        terms: offerForm.terms,
        expiryDate: offerForm.expiryDate,
      });
      showToast('Sponsorship offer sent!');
      setOfferModal(null);
      setOfferForm({ supportType: '', offeredAmount: '', terms: '', expiryDate: '' });
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const respondOffer = async (offerId, action) => {
    try {
      await api.patch(`/sponsorships/${offerId}/${action}`);
      showToast(action === 'accept' ? 'Offer accepted! Project created.' : `Offer ${action}ed.`);
      setConfirmState(null);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <Spinner />;
  if (loadError) return <LoadError message={loadError} />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Proposals & Sponsorship Offers</h1>

      {proposals.length === 0 ? (
        <EmptyState title="No proposals yet" description="Proposals submitted by teams or received for your challenges will appear here." />
      ) : (
        <div className="space-y-4">
          {proposals.map((p) => {
            const isLeader = user.role === 'STUDENT' && p.team.members?.some(
              (m) => m.studentId === user.studentProfile?.id && m.role === 'LEADER'
            );
            const hasPendingOffer = p.sponsorships.some((s) => s.status === 'PENDING');

            return (
              <Card key={p.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold">{p.challenge.title}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Team: <strong>{p.team.name}</strong> ({p.team.university}) • Company: {p.challenge.company.companyName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.isConfidential && <StatusBadge status="CONFIDENTIAL" />}
                    <StatusBadge status={p.status} />
                  </div>
                </div>

                <p className="whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">{p.description}</p>

                {p.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {p.attachments.map((a) => (
                      <a
                        key={a.id}
                        href={`/api/proposals/${p.id}/attachments/${a.id}`}
                        className="rounded-lg border border-primary/40 px-3 py-1 text-xs font-medium text-primary hover:bg-primary/10"
                      >
                        Download {a.originalName} ({Math.round(a.sizeBytes / 1024)} KB)
                      </a>
                    ))}
                  </div>
                )}

                {p.feedback && (
                  <p className="rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-800">
                    <strong>Company Feedback:</strong> {p.feedback}
                  </p>
                )}

                {/* Student Leader Withdraw (FR-28) */}
                {isLeader && ['SUBMITTED', 'UNDER_REVIEW'].includes(p.status) && (
                  <Button
                    variant="danger"
                    onClick={() => setConfirmState({ type: 'withdraw', id: p.id, title: 'Withdraw Proposal', message: 'Withdrawing is permanent — your team cannot submit another proposal for this challenge.' })}
                  >
                    Withdraw Proposal
                  </Button>
                )}

                {/* Company Evaluation Controls (FR-29, FR-30) */}
                {user.role === 'COMPANY' && ['SUBMITTED', 'UNDER_REVIEW'].includes(p.status) && (
                  <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <Textarea
                      placeholder="Feedback for the student team..."
                      value={feedbackMap[p.id] ?? p.feedback}
                      onChange={(e) => setFeedbackMap((m) => ({ ...m, [p.id]: e.target.value }))}
                    />
                    <div className="flex flex-wrap gap-2">
                      {p.status === 'SUBMITTED' && (
                        <Button variant="secondary" onClick={() => evaluate(p.id, 'UNDER_REVIEW')}>Mark Under Review</Button>
                      )}
                      <Button variant="success" onClick={() => evaluate(p.id, 'ACCEPTED')}>Accept Proposal</Button>
                      <Button variant="danger" onClick={() => evaluate(p.id, 'REJECTED')}>Reject Proposal</Button>
                    </div>
                  </div>
                )}

                {/* Company Offer Sponsorship (FR-31, BR-12) */}
                {user.role === 'COMPANY' && p.status === 'ACCEPTED' && !hasPendingOffer && !p.project && (
                  <Button onClick={() => setOfferModal(p)}>Send Sponsorship Offer</Button>
                )}

                {/* Sponsorship Offers List (FR-31..33) */}
                {p.sponsorships.length > 0 && (
                  <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Sponsorship Offers</h3>
                    {p.sponsorships.map((s) => (
                      <div key={s.id} className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-800/60 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold">
                            {s.supportType} {s.offeredAmount ? `• Amount: ${s.offeredAmount}` : ''}
                          </span>
                          <StatusBadge status={s.status} />
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{s.terms}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Expires: {new Date(s.expiryDate).toLocaleDateString()}</p>

                        {s.status === 'PENDING' && isLeader && (
                          <div className="flex gap-2">
                            <Button
                              variant="success"
                              onClick={() => setConfirmState({ type: 'acceptOffer', id: s.id, title: 'Accept Sponsorship Offer', message: 'Accepting this offer will immediately create your active sponsored project.' })}
                            >
                              Accept Offer
                            </Button>
                            <Button
                              variant="danger"
                              onClick={() => setConfirmState({ type: 'declineOffer', id: s.id, title: 'Decline Offer', message: 'Decline this sponsorship offer? No project will be created.' })}
                            >
                              Decline Offer
                            </Button>
                          </div>
                        )}
                        {s.status === 'PENDING' && user.role === 'COMPANY' && (
                          <Button variant="secondary" onClick={() => respondOffer(s.id, 'cancel')}>Cancel Offer</Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Offer Creation Modal */}
      <Modal open={Boolean(offerModal)} title="Create Sponsorship Offer" onClose={() => setOfferModal(null)}>
        <form onSubmit={sendOffer} className="space-y-3">
          <Input label="Type of Support" placeholder="e.g. Mentorship + Grant" value={offerForm.supportType} onChange={(e) => setOfferForm({ ...offerForm, supportType: e.target.value })} required />
          <Input label="Optional Amount" type="number" value={offerForm.offeredAmount} onChange={(e) => setOfferForm({ ...offerForm, offeredAmount: e.target.value })} />
          <Textarea label="Summary of Terms" value={offerForm.terms} onChange={(e) => setOfferForm({ ...offerForm, terms: e.target.value })} required />
          <Input label="Offer Expiry Date" type="date" value={offerForm.expiryDate} onChange={(e) => setOfferForm({ ...offerForm, expiryDate: e.target.value })} required />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setOfferModal(null)}>Cancel</Button>
            <Button type="submit">Send Offer</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          if (confirmState.type === 'withdraw') withdraw(confirmState.id);
          if (confirmState.type === 'acceptOffer') respondOffer(confirmState.id, 'accept');
          if (confirmState.type === 'declineOffer') respondOffer(confirmState.id, 'decline');
        }}
      />
    </div>
  );
}
