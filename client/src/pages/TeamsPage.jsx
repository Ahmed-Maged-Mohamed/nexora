import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, Card, ConfirmDialog, EmptyState, ErrorBanner, Input, LoadError, Spinner, StatusBadge, Textarea } from '../components/UI.jsx';

// FR-13..17: Student Teams, Invitations, and Members
export function TeamsPage() {
  const { showToast } = useAuth();
  const [data, setData] = useState({ teams: [], incomingInvitations: [] });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', university: '', specialization: '', maxSize: 5, description: '' });
  const [inviteEmails, setInviteEmails] = useState({});
  const [confirmRemove, setConfirmRemove] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/teams').then(setData).catch((err) => setLoadError(err.message)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const createTeam = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/teams', form);
      setForm({ name: '', university: '', specialization: '', maxSize: 5, description: '' });
      showToast('Team created! You are the team leader.');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const sendInvite = async (teamId) => {
    try {
      await api.post(`/teams/${teamId}/invitations`, { email: inviteEmails[teamId] || '' });
      setInviteEmails((m) => ({ ...m, [teamId]: '' }));
      showToast('Invitation sent.');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const respond = async (invitationId, action) => {
    try {
      await api.patch(`/teams/invitations/${invitationId}/${action}`);
      showToast(`Invitation ${action}ed.`);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const removeMember = async () => {
    try {
      await api.del(`/teams/${confirmRemove.teamId}/members/${confirmRemove.studentId}`);
      showToast('Member removed.');
      setConfirmRemove(null);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <Spinner />;
  if (loadError) return <LoadError message={loadError} />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Student Teams</h1>

      {/* Incoming invitations (FR-15) */}
      {data.incomingInvitations.length > 0 && (
        <Card className="space-y-3 border-primary/40">
          <h2 className="text-lg font-bold">Pending Invitations For You</h2>
          {data.incomingInvitations.map((inv) => (
            <div key={inv.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
              <div>
                <p className="font-semibold">{inv.team.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{inv.team.university} • {inv.team.specialization}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="success" onClick={() => respond(inv.id, 'accept')}>Accept</Button>
                <Button variant="secondary" onClick={() => respond(inv.id, 'decline')}>Decline</Button>
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* Create Team (FR-13) */}
      <Card>
        <h2 className="mb-3 text-lg font-bold">Create a New Team</h2>
        <form onSubmit={createTeam} className="grid gap-3 md:grid-cols-2">
          <div className="md:col-span-2"><ErrorBanner message={error} /></div>
          <Input label="Team Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="University" value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} required />
          <Input label="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} required />
          <Input label="Max Members (2–10)" type="number" min={2} max={10} value={form.maxSize} onChange={(e) => setForm({ ...form, maxSize: e.target.value })} required />
          <div className="md:col-span-2">
            <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="md:col-span-2"><Button type="submit">Create Team</Button></div>
        </form>
      </Card>

      {/* My Teams (FR-14, FR-16, FR-17) */}
      {data.teams.length === 0 ? (
        <EmptyState title="You are not in any team yet" description="Create a team above or accept an invitation." />
      ) : (
        <div className="space-y-4">
          {data.teams.map((t) => (
            <Card key={t.id} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold">{t.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.university} • {t.specialization} • {t.members.length}/{t.maxSize} members</p>
                </div>
                <StatusBadge status={t.myRole} />
              </div>
              {t.description && <p className="text-sm text-slate-600 dark:text-slate-300">{t.description}</p>}

              <div>
                <h4 className="mb-2 text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Members</h4>
                <div className="space-y-2">
                  {t.members.map((m) => (
                    <div key={m.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60">
                      <span>{m.student.fullName} ({m.student.user.email}) — <strong>{m.role}</strong></span>
                      {t.myRole === 'LEADER' && m.role !== 'LEADER' && (
                        <Button variant="danger" className="text-xs px-2.5 py-1" onClick={() => setConfirmRemove({ teamId: t.id, studentId: m.studentId, name: m.student.fullName })}>
                          Remove
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {t.myRole === 'LEADER' && (
                <div className="space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Invite student by email..."
                      value={inviteEmails[t.id] || ''}
                      onChange={(e) => setInviteEmails((m) => ({ ...m, [t.id]: e.target.value }))}
                    />
                    <Button type="button" onClick={() => sendInvite(t.id)}>Invite</Button>
                  </div>

                  {t.invitations.length > 0 && (
                    <div className="space-y-1 text-xs">
                      <p className="font-semibold text-slate-500 dark:text-slate-400">Invitations:</p>
                      {t.invitations.map((inv) => (
                        <div key={inv.id} className="flex items-center justify-between">
                          <span>{inv.invitedStudent.fullName} ({inv.invitedStudent.user.email})</span>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={inv.status} />
                            {inv.status === 'PENDING' && (
                              <button className="text-rose-600 hover:underline" onClick={() => respond(inv.id, 'cancel')}>Cancel</button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmRemove)}
        title="Remove Team Member"
        message={`Remove ${confirmRemove?.name} from this team?`}
        confirmLabel="Remove"
        onCancel={() => setConfirmRemove(null)}
        onConfirm={removeMember}
      />
    </div>
  );
}
