import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { Button, Card, EmptyState, LoadError, Spinner } from '../components/UI.jsx';

// FR-39 & FR-40: View notifications and mark one or all as read
export function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/notifications').then((d) => setItems(d.notifications)).catch((err) => setLoadError(err.message)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    load();
  };

  const markAll = async () => {
    await api.patch('/notifications/read-all');
    load();
  };

  if (loading) return <Spinner />;
  if (loadError) return <LoadError message={loadError} />;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {items.some((n) => !n.isRead) && <Button variant="secondary" onClick={markAll}>Mark All Read</Button>}
      </div>

      {items.length === 0 ? (
        <EmptyState title="No notifications yet" />
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <Card key={n.id} className={`flex items-start justify-between gap-3 ${!n.isRead ? 'border-primary/60 bg-primary/5' : ''}`}>
              <div>
                <p className="font-semibold text-sm">{n.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
                <p className="mt-1 text-[11px] text-slate-400">{new Date(n.createdAt).toLocaleString()}</p>
                {n.link && <Link to={n.link} className="mt-1 inline-block text-xs font-medium text-primary hover:underline">Open →</Link>}
              </div>
              {!n.isRead && <Button variant="secondary" className="text-xs px-2.5 py-1" onClick={() => markRead(n.id)}>Mark Read</Button>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
