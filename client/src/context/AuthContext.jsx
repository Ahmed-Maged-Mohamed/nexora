import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, ensureCsrf } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const data = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    ensureCsrf().finally(() => refreshUser());
  }, [refreshUser]);

  const login = async (credentials) => {
    const data = await api.post('/auth/login', credentials);
    setUser(data.user);
    showToast('Welcome back!');
    return data.user;
  };

  const register = async (payload) => {
    const data = await api.post('/auth/register', payload);
    setUser(data.user);
    showToast('Account created!');
    return data.user;
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
    showToast('Logged out.');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, toast, showToast }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
