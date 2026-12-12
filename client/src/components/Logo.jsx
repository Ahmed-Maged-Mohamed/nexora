// NEXORA logo: two pillars (the company and the student team) joined by
// the indigo diagonal (the project that connects them). Same drawing as public/logo.svg.
export function Logo() {
  return (
    <span className="flex items-center gap-2 font-heading text-xl font-bold tracking-tight text-slate-900 dark:text-white">
      <svg viewBox="0 0 28 32" className="h-6 w-auto" aria-hidden="true">
        <rect x="2" y="3" width="6" height="26" rx="3" fill="currentColor" />
        <rect x="20" y="3" width="6" height="26" rx="3" fill="currentColor" />
        <path d="M11 6.5 17 25.5" stroke="#6366F1" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
      NEXORA
    </span>
  );
}
