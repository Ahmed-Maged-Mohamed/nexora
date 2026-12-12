import { useState } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, ErrorBanner, Input, Modal, Textarea } from './UI.jsx';

// FR-42: Allow logged-in users to report a challenge, proposal, company, or user
export function ReportModal({ open, onClose, targetType, targetId }) {
  const { showToast } = useAuth();
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/reports', { targetType, targetId, reason, description });
      showToast('Report submitted for admin review.');
      setReason('');
      setDescription('');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} title={`Report ${targetType}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <ErrorBanner message={error} />
        <Input label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} required placeholder="e.g. Spam, policy violation" />
        <Textarea label="Details" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Explain what happened..." />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="danger" disabled={saving}>{saving ? 'Sending...' : 'Submit Report'}</Button>
        </div>
      </form>
    </Modal>
  );
}
