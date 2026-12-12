import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { Button, Card, DueDate, ErrorBanner, LoadError, Select, Spinner, StatusBadge, Textarea } from '../components/UI.jsx';
import { ReportModal } from '../components/ReportModal.jsx';

// FR-04 & FR-22..26: Challenge details + Team Leader proposal submission with optional PDF
export function ChallengeDetailPage() {
  const { id } = useParams();
  const { user, showToast } = useAuth();
  const [challenge, setChallenge] = useState(null);
  const [leaderTeams, setLeaderTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reportOpen, setReportOpen] = useState(false);

  const [teamId, setTeamId] = useState('');
  const [description, setDescription] = useState('');
  const [isConfidential, setIsConfidential] = useState(false);
  const [file, setFile] = useState(null);
  const { loading: submitting, error, run } = useAsync();

  useEffect(() => {
    api
      .get(`/challenges/${id}`)
      .then((d) => setChallenge(d.challenge))
      .catch((err) => { if (err.status !== 404) setLoadError(err.message); })
      .finally(() => setLoading(false));

    if (user?.role === 'STUDENT') {
      api.get('/teams').then((d) => {
        const mine = d.teams.filter((t) => t.myRole === 'LEADER');
        setLeaderTeams(mine);
        if (mine[0]) setTeamId(String(mine[0].id));
      }).catch(() => {});
    }
  }, [id, user]);

  const submitProposal = async (e) => {
    e.preventDefault();
    await run(async () => {
      const fd = new FormData();
      fd.append('challengeId', String(challenge.id));
      fd.append('teamId', teamId);
      fd.append('description', description);
      fd.append('isConfidential', String(isConfidential));
      if (file) fd.append('attachment', file);

      await api.post('/proposals', fd);
      showToast('Proposal submitted successfully!');
      setDescription('');
      setFile(null);
    });
  };

  if (loading) return <Spinner />;
  if (loadError) return <LoadError message={loadError} />;
  if (!challenge) {
    return (
      <Card>
        This challenge doesn't exist or was removed.{' '}
        <Link to="/challenges" className="font-semibold text-primary hover:underline">Browse open challenges</Link>
      </Card>
    );
  }

  const deadlinePassed = new Date(challenge.deadline) <= new Date();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{challenge.category?.name} • {challenge.difficulty}</p>
            <h1 className="mt-1 text-2xl font-bold">{challenge.title}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">By {challenge.company?.companyName} ({challenge.company?.location || 'N/A'})</p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={challenge.status} />
            {user && <Button variant="secondary" onClick={() => setReportOpen(true)} className="text-xs px-2.5 py-1">Report</Button>}
          </div>
        </div>

        <p className="text-sm font-medium">{challenge.summary}</p>
        <p className="whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{challenge.description}</p>

        <div className="grid gap-3 rounded-lg bg-slate-50 p-4 text-xs md:grid-cols-4 dark:bg-slate-800/60">
          <div><span className="text-slate-500 dark:text-slate-400">Deadline</span><p><DueDate date={challenge.deadline} /></p></div>
          <div><span className="text-slate-500 dark:text-slate-400">Budget Range</span><p className="font-semibold">{challenge.budgetMax ? `${challenge.budgetMin || 0} – ${challenge.budgetMax}` : 'Not specified'}</p></div>
          <div><span className="text-slate-500 dark:text-slate-400">Suggested Team</span><p className="font-semibold">{challenge.teamSize || 'Flexible'}</p></div>
          <div><span className="text-slate-500 dark:text-slate-400">Proposals</span><p className="font-semibold">{challenge._count?.proposals || 0}</p></div>
        </div>

        {challenge.deliverables && (
          <div>
            <h2 className="text-sm font-bold">Expected Deliverables</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{challenge.deliverables}</p>
          </div>
        )}
        {challenge.requiredSkills && (
          <div>
            <h2 className="text-sm font-bold">Required Skills</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{challenge.requiredSkills}</p>
          </div>
        )}
      </Card>

      {/* Proposal Submission Box for Student Team Leaders (FR-22..26) */}
      {user?.role === 'STUDENT' && challenge.status === 'OPEN' && !deadlinePassed && (
        <Card>
          <h2 className="mb-3 text-lg font-bold">Submit Team Proposal</h2>
          {leaderTeams.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Only a team leader can submit a proposal. <Link to="/teams" className="font-semibold text-primary underline">Create a team first</Link>.
            </p>
          ) : (
            <form onSubmit={submitProposal} className="space-y-3">
              <ErrorBanner message={error} />
              <Select label="Select Your Team" value={teamId} onChange={(e) => setTeamId(e.target.value)}>
                {leaderTeams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
              <Textarea
                label="Proposed Solution"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                placeholder="Describe your architecture, plan, and expected impact..."
              />
              <div>
                <label className="block text-sm font-medium">Optional PDF Attachment (max 5 MB)</label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="mt-1 text-xs"
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={isConfidential} onChange={(e) => setIsConfidential(e.target.checked)} />
                Mark proposal as confidential (visible only to your team, challenge owner & moderators)
              </label>
              <Button type="submit" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Proposal'}</Button>
            </form>
          )}
        </Card>
      )}

      <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} targetType="CHALLENGE" targetId={challenge.id} />
    </div>
  );
}
