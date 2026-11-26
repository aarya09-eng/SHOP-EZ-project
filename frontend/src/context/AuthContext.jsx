import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    authApi.me().then(value => { if (active) setUser(value); }).catch(() => { if (active) setUser(null); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const value = useMemo(() => ({
    user, loading,
    async login(credentials) { const next = await authApi.login(credentials); setUser(next); return next; },
    async register(data) { const next = await authApi.register(data); setUser(next); return next; },
    async logout() { await authApi.logout().catch(() => {}); setUser(null); },
    refreshUser: async () => { const next = await authApi.me(); setUser(next); return next; },
  }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
