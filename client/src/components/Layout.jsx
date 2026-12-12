import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { IS_DEMO } from '../services/api.js';
import { resetDemoDb } from '../services/demoApi.js';
import { Button } from './UI.jsx';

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
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navCls = ({ isActive }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-primary text-white'
        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      {IS_DEMO && (
        <div className="bg-indigo-600 px-4 py-1.5 text-center text-xs font-medium text-white flex flex-wrap items-center justify-center gap-3">
          <span>Interactive GitHub Pages Demo (fictional data stored in your browser). Run locally for the full Node.js + MySQL backend.</span>
          <button onClick={resetDemoDb} className="rounded bg-white/20 px-2 py-0.5 hover:bg-white/30">
            Reset Demo
          </button>
        </div>
      )}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-lg ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-primary'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            {user && (
              <button
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Toggle menu"
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-800"
              >
                ☰
              </button>
            )}
            <Link to={user ? '/dashboard' : '/'} className="font-heading text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              NEXORA
            </Link>
          </div>

          {!user && (
            <nav className="hidden items-center gap-5 text-sm font-medium md:flex">
              <Link to="/challenges" className="hover:text-primary">Challenges</Link>
              <Link to="/companies" className="hover:text-primary">Companies</Link>
              <Link to="/how-it-works" className="hover:text-primary">How It Works</Link>
              <Link to="/about" className="hover:text-primary">About</Link>
              <Link to="/contact" className="hover:text-primary">Contact</Link>
            </nav>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label="Toggle light or dark theme"
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {dark ? '☀ Light' : '🌙 Dark'}
            </button>
            {user ? (
              <Button variant="secondary" onClick={handleLogout} className="text-xs px-3 py-1.5">
                Logout
              </Button>
            ) : (
              <>
                <Link to="/login"><Button variant="secondary" className="text-xs px-3 py-1.5">Login</Button></Link>
                <Link to="/register"><Button className="text-xs px-3 py-1.5">Register</Button></Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content (with Role Sidebar when logged in) */}
      <div className="mx-auto flex w-full max-w-7xl flex-1">
        {user && (
          <aside className={`${menuOpen ? 'block' : 'hidden'} w-56 shrink-0 border-r border-slate-200 bg-white p-4 md:block dark:border-slate-800 dark:bg-slate-900`}>
            <div className="mb-4 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
              <p className="truncate text-xs font-semibold text-primary">{user.role}</p>
              <p className="truncate text-xs text-slate-600 dark:text-slate-300">{user.email}</p>
            </div>
            <nav className="space-y-1">
              {(ROLE_LINKS[user.role] || []).map((item) => (
                <NavLink key={item.to} to={item.to} className={navCls} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </aside>
        )}

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4">
          <span>© {new Date().getFullYear()} NEXORA — Demo entries & figures are fictional.</span>
          <div className="flex gap-4">
            <Link to="/about" className="hover:text-primary">About</Link>
            <Link to="/how-it-works" className="hover:text-primary">How It Works</Link>
            <Link to="/contact" className="hover:text-primary">Contact</Link>
            <Link to="/privacy" className="hover:text-primary">Privacy</Link>
            <Link to="/terms" className="hover:text-primary">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
