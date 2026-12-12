import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { IS_DEMO } from '../services/api.js';
import { resetDemoDb } from '../services/demoApi.js';
import { Button, ConfirmDialog, buttonClass } from './UI.jsx';
import { Logo } from './Logo.jsx';

// Visitors: shown in the header on desktop and in the menu on phones
const PUBLIC_LINKS = [
  { to: '/challenges', label: 'Challenges' },
  { to: '/companies', label: 'Companies' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

const ROLE_LINKS = {
  STUDENT: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/challenges', label: 'Challenges' },
    { to: '/teams', label: 'My Teams' },
    { to: '/proposals', label: 'Proposals & Offers' },
    { to: '/projects', label: 'Projects' },
    { to: '/notifications', label: 'Notifications' },
    { to: '/profile', label: 'Profile' },
  ],
  COMPANY: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/company/challenges', label: 'My Challenges' },
    { to: '/proposals', label: 'Proposals & Offers' },
    { to: '/projects', label: 'Projects' },
    { to: '/notifications', label: 'Notifications' },
    { to: '/profile', label: 'Company Profile' },
  ],
  ADMIN: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/admin', label: 'Admin Panel' },
    { to: '/challenges', label: 'Browse Challenges' },
    { to: '/notifications', label: 'Notifications' },
  ],
};

// SRS Section 5.1: Public navbar for visitors; role-based sidebar for logged-in users
export function Layout({ children }) {
  const { user, logout, toast } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const navigate = useNavigate();

  // Escape closes the phone menu, like any other overlay
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navCls = ({ isActive }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary/10 text-primary'
        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
    }`;

  const menuLinks = user ? ROLE_LINKS[user.role] || [] : PUBLIC_LINKS;

  return (
    <div className="min-h-screen flex flex-col">
      {IS_DEMO && (
        <div className="bg-slate-900 px-4 py-1.5 text-center text-xs text-slate-200">
          Demo with fictional data saved in your browser
          <span className="hidden sm:inline">. Run it locally for the full Node.js + MySQL backend</span>.{' '}
          <button onClick={() => setConfirmReset(true)} className="font-semibold text-white underline underline-offset-2">
            Reset demo
          </button>
        </div>
      )}
      <ConfirmDialog
        open={confirmReset}
        title="Reset the demo?"
        message="This deletes every change you made in this demo and signs you out. It can't be undone."
        confirmLabel="Reset demo"
        onCancel={() => setConfirmReset(false)}
        onConfirm={resetDemoDb}
      />
      {toast && (
        <div
          role="status"
          className={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-lg ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-primary dark:text-slate-950'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Menu"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true">
                <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <Link to={user ? '/dashboard' : '/'} aria-label="NEXORA home">
              <Logo />
            </Link>
          </div>

          {!user && (
            <nav className="hidden items-center gap-5 text-sm font-medium md:flex">
              {PUBLIC_LINKS.map((item) => (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => `py-1 ${isActive ? 'text-primary' : 'hover:text-primary'}`}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {dark ? 'Light' : 'Dark'}
            </button>
            {user ? (
              <Button variant="secondary" onClick={handleLogout}>Log out</Button>
            ) : (
              <>
                <Link to="/login" className={buttonClass('secondary', 'hidden sm:inline-flex')}>Log in</Link>
                <Link to="/register" className={buttonClass()}>Register</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* On phones the menu slides over the page; the dimmed backdrop closes it */}
      {menuOpen && (
        <button aria-label="Close menu" className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setMenuOpen(false)} />
      )}

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        <aside
          id="site-menu"
          className={`${menuOpen ? 'fixed inset-y-0 left-0 z-50 block overflow-y-auto shadow-xl' : 'hidden'} w-64 shrink-0 border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 ${
            user ? 'md:static md:block md:w-56 md:shadow-none' : 'md:hidden'
          }`}
        >
          {user && (
            <div className="mb-4 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
              <p className="text-xs font-semibold capitalize text-slate-900 dark:text-white">{user.role.toLowerCase()}</p>
              <p className="truncate text-xs text-slate-600 dark:text-slate-300" title={user.email}>{user.email}</p>
            </div>
          )}
          <nav className="space-y-1">
            {menuLinks.map((item) => (
              <NavLink key={item.to} to={item.to} className={navCls} onClick={() => setMenuOpen(false)}>
                {item.label}
              </NavLink>
            ))}
            {!user && (
              <NavLink to="/login" className={navCls} onClick={() => setMenuOpen(false)}>Log in</NavLink>
            )}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4">
          <span>© {new Date().getFullYear()} NEXORA. Demo entries and figures are fictional.</span>
          <div className="flex flex-wrap gap-x-4">
            <Link to="/about" className="py-1 hover:text-primary">About</Link>
            <Link to="/how-it-works" className="py-1 hover:text-primary">How it works</Link>
            <Link to="/contact" className="py-1 hover:text-primary">Contact</Link>
            <Link to="/privacy" className="py-1 hover:text-primary">Privacy</Link>
            <Link to="/terms" className="py-1 hover:text-primary">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
