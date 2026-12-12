import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, Card, ErrorBanner, Input, Textarea, buttonClass } from '../components/UI.jsx';

// FR-03: About Us, How It Works, Contact Us, Privacy Policy, Terms of Use, 404
export function AboutPage() {
  return (
    <Card className="mx-auto max-w-3xl space-y-3">
      <h1 className="text-2xl font-bold">About NEXORA</h1>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        NEXORA bridges the gap between university graduation project teams and verified industry partners. Companies share practical problems they want explored, and student teams build real, milestone-tracked prototypes with sponsorship support.
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Note: Seeded demonstration companies, universities, and figures are fictional and provided solely for academic demonstration.
      </p>
    </Card>
  );
}

export function HowItWorksPage() {
  return (
    <Card className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">How NEXORA Works</h1>
      <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-300">
        <li><strong>Register & Verify:</strong> Students and companies register. Administrators verify companies before they can publish challenges.</li>
        <li><strong>Teams & Proposals:</strong> Students form teams; team leaders submit one proposal per open challenge with an optional private PDF (max 5 MB).</li>
        <li><strong>Evaluate & Sponsor:</strong> Companies review proposals and may accept them, then send a separate sponsorship offer.</li>
        <li><strong>Deliver Milestones:</strong> Once the team leader accepts an offer, an active project starts. The company defines milestones, the team submits progress, and both review each other on completion.</li>
      </ol>
    </Card>
  );
}

export function ContactPage() {
  const { showToast } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/public/contact', form);
      showToast('Message sent! Thank you for reaching out.');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="mx-auto max-w-xl">
      <h1 className="mb-4 text-2xl font-bold">Contact Us</h1>
      <form onSubmit={submit} className="space-y-3">
        <ErrorBanner message={error} />
        <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <Input label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
        <Textarea label="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
        <Button type="submit" disabled={saving}>{saving ? 'Sending...' : 'Send Message'}</Button>
      </form>
    </Card>
  );
}

export function PrivacyPage() {
  return (
    <Card className="mx-auto max-w-3xl space-y-3">
      <h1 className="text-2xl font-bold">Privacy Policy</h1>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        NEXORA stores only the account, profile, team, proposal, and project data needed to operate the platform. Passwords are stored as bcrypt hashes, sessions use HttpOnly cookies, and confidential proposals and PDF attachments are accessible only to the submitting team, challenge owner, and moderating administrators.
      </p>
    </Card>
  );
}

export function TermsPage() {
  return (
    <Card className="mx-auto max-w-3xl space-y-3">
      <h1 className="text-2xl font-bold">Terms of Use</h1>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Sponsorship terms recorded on NEXORA are informational summaries only and do not constitute legally binding electronic contracts. Funding and formal agreements are arranged directly between the sponsoring company and student team. Accounts violating platform policy may be suspended by administrators.
      </p>
    </Card>
  );
}

export function NotFoundPage() {
  return (
    <Card className="mx-auto max-w-md py-12 text-center">
      <h1 className="text-4xl font-bold text-primary">404</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">The page you requested does not exist.</p>
      <Link to="/" className={buttonClass('primary', 'mt-4')}>Back to home</Link>
    </Card>
  );
}
