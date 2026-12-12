import { useEffect, useId, useRef } from 'react';

// Reusable, accessible UI building blocks (SRS 5.1, NFR-07, NFR-16)
export function Card({ children, className = '' }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      {children}
    </div>
  );
}

const BUTTON_STYLES = {
  primary: 'bg-primary text-white hover:bg-primary/90 dark:text-slate-950 disabled:opacity-50',
  secondary: 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50',
};

// Shared by <Button> and by links that should look like buttons (<Link className={buttonClass()}>),
// so a link never has to wrap a button.
export function buttonClass(variant = 'primary', extra = '') {
  return `inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors ${BUTTON_STYLES[variant]} ${extra}`;
}

export function Button({ children, variant = 'primary', className = '', ...props }) {
  return (
    <button {...props} className={buttonClass(variant, className)}>
      {children}
    </button>
  );
}

export function Field({ label, error, children, htmlFor }) {
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
        </label>
      )}
      {children}
      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}

const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100';

// The <label for> only works when the field has an id, so each field gets a unique one
// from React's useId() unless the caller passes its own.
export function Input({ label, error, id, ...props }) {
  const fieldId = useId();
  return (
    <Field label={label} error={error} htmlFor={id || fieldId}>
      <input id={id || fieldId} {...props} className={`${inputCls} ${props.className || ''}`} />
    </Field>
  );
}

export function Textarea({ label, error, id, ...props }) {
  const fieldId = useId();
  return (
    <Field label={label} error={error} htmlFor={id || fieldId}>
      <textarea id={id || fieldId} rows={3} {...props} className={`${inputCls} ${props.className || ''}`} />
    </Field>
  );
}

export function Select({ label, error, id, children, ...props }) {
  const fieldId = useId();
  return (
    <Field label={label} error={error} htmlFor={id || fieldId}>
      <select id={id || fieldId} {...props} className={`${inputCls} ${props.className || ''}`}>
        {children}
      </select>
    </Field>
  );
}

const BADGE_COLORS = {
  OPEN: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  ACTIVE: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  APPROVED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  ACCEPTED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  COMPLETED: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300',
  RESOLVED: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300',
  PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  SUBMITTED: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
  UNDER_REVIEW: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300',
  REVISION_REQUESTED: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  REJECTED: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
  DECLINED: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
  SUSPENDED: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
  CLOSED: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  ARCHIVED: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  WITHDRAWN: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  DRAFT: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  CANCELLED: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  EXPIRED: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  DISMISSED: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export function StatusBadge({ status }) {
  const cls = BADGE_COLORS[status] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200';
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {String(status || '').replace(/_/g, ' ')}
    </span>
  );
}

// Deadlines show a countdown next to the date, because the countdown is what a team plans around.
export function DueDate({ date }) {
  const days = Math.ceil((new Date(date) - Date.now()) / 86_400_000);
  const countdown = days < 0 ? 'Deadline passed' : days === 0 ? 'Due today' : `Due in ${days} day${days === 1 ? '' : 's'}`;
  return (
    <span className="tabular-nums">
      <strong className="font-semibold">{countdown}</strong> · {new Date(date).toLocaleDateString()}
    </span>
  );
}

// Pass onRetry when the error came from loading the page, so the user has a way forward.
export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
      <span>{message}</span>
      {onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

// Used by every page when its first load fails: shows the error instead of a misleading empty list.
export function LoadError({ message }) {
  return <ErrorBanner message={`Couldn't load this page. ${message}`} onRetry={() => window.location.reload()} />;
}

export function EmptyState({ title, description, action }) {
  return (
    <Card className="py-10 text-center">
      <p className="font-heading text-base font-semibold">{title}</p>
      {description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}

export function Spinner() {
  return (
    <div className="flex items-center justify-center py-12" role="status" aria-label="Loading">
      <div className="h-8 w-8 motion-safe:animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}

// Built on the native <dialog> element: showModal() gives focus trapping, Escape to close
// and a backdrop for free. Escape fires "cancel", which we route to onClose.
export function Modal({ open, title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (open) ref.current.showModal();
    else ref.current.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="w-full max-w-lg rounded-xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-black/50 dark:bg-slate-900 dark:text-slate-100"
    >
      {open && (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h3 id={titleId} className="text-lg font-bold">{title}</h3>
            <button onClick={onClose} aria-label="Close" className="rounded p-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100">✕</button>
          </div>
          {children}
        </>
      )}
    </dialog>
  );
}

// SRS Section 5.1: Confirmation dialog before any destructive or irreversible action
export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', onCancel, onConfirm }) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-sm text-slate-600 dark:text-slate-300">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}
