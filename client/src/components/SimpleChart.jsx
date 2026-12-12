import { Card } from './UI.jsx';

// Compact, dependency-free bar chart for Student, Company & Admin dashboards (FR-41, FR-43)
export function SimpleChart({ title, items = [] }) {
  const max = Math.max(1, ...items.map((i) => i.value));

  return (
    <Card>
      <h2 className="mb-4 text-base font-bold">{title}</h2>
      <div className="space-y-3">
        {items.map((item) => {
          const pct = Math.round((item.value / max) * 100);
          return (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="inline-block first-letter:uppercase">{item.label.toLowerCase()}</span>
                <span>{item.value}</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-primary transition-[width]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
