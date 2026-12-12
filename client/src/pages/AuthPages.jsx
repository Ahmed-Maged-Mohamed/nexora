import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { IS_DEMO } from '../services/api.js';
import { Button, Card, ErrorBanner, Input, Select } from '../components/UI.jsx';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { loading, error, run } = useAsync();
  const [form, setForm] = useState({ email: '', password: '' });

  const submit = async (e) => {
    e.preventDefault();
    await run(async () => {
      await login(form);
      navigate('/dashboard');
    });
  };

  const quickLogin = (email) =>
    run(async () => {
      await login({ email, password: 'Password123!' });
      navigate('/dashboard');
    });

  return (
    <Card className="mx-auto mt-6 max-w-md">
      <h1 className="mb-1 text-2xl font-bold">Sign In to NEXORA</h1>
      <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
        Demo accounts (password: <code>Password123!</code>): student@nexora.demo, nimbus@company.demo, admin@nexora.demo
      </p>
      {IS_DEMO && (
        <div className="mb-4 flex flex-wrap gap-2">
          <Button type="button" variant="secondary" className="text-xs px-2.5 py-1" onClick={() => quickLogin('student@nexora.demo')}>Demo Student</Button>
          <Button type="button" variant="secondary" className="text-xs px-2.5 py-1" onClick={() => quickLogin('nimbus@company.demo')}>Demo Company</Button>
          <Button type="button" variant="secondary" className="text-xs px-2.5 py-1" onClick={() => quickLogin('admin@nexora.demo')}>Demo Admin</Button>
        </div>
      )}
      <form onSubmit={submit} className="space-y-3">
        <ErrorBanner message={error} />
        <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <Button type="submit" disabled={loading} className="w-full">{loading ? 'Signing in...' : 'Login'}</Button>
      </form>
      <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
        No account yet? <Link to="/register" className="font-semibold text-primary hover:underline">Register</Link>
      </p>
    </Card>
  );
}

// FR-06 & BR-02: Only STUDENT or COMPANY can register publicly
export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { loading, error, fieldErrors, run } = useAsync();
  const [form, setForm] = useState({ role: 'STUDENT', name: '', email: '', password: '' });

  const submit = async (e) => {
    e.preventDefault();
    await run(async () => {
      await register(form);
      navigate('/dashboard');
    });
  };

  return (
    <Card className="mx-auto mt-6 max-w-md">
      <h1 className="mb-4 text-2xl font-bold">Create a NEXORA Account</h1>
      <form onSubmit={submit} className="space-y-3">
        <ErrorBanner message={error} />
        <Select label="Account Type" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="STUDENT">University Student</option>
          <option value="COMPANY">Industry Company</option>
        </Select>
        <Input
          label={form.role === 'COMPANY' ? 'Company Name' : 'Full Name'}
          value={form.name}
          error={fieldErrors.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <Input
          label="Email"
          type="email"
          value={form.email}
          error={fieldErrors.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <Input
          label="Password (min 8 characters)"
          type="password"
          value={form.password}
          error={fieldErrors.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? 'Creating account...' : 'Register'}
        </Button>
      </form>
      <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
        Already registered? <Link to="/login" className="font-semibold text-primary hover:underline">Login</Link>
      </p>
    </Card>
  );
}
