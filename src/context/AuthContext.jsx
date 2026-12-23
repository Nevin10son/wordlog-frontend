import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, setUnauthorizedHandler, tokenStore } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const qc = useQueryClient();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (tokenStore.get() ? 'loading' : 'guest'));

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setStatus('guest');
    qc.clear();
  }, [qc]);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!tokenStore.get()) return;
    api.auth
      .me()
      .then(({ user: u }) => {
        setUser(u);
        setStatus('authed');
      })
      .catch(logout);
  }, [logout]);

  const finish = ({ token, user: u }) => {
    tokenStore.set(token);
    setUser(u);
    setStatus('authed');
  };

  const value = useMemo(
    () => ({
      user,
      status,
      login: async (body) => finish(await api.auth.login(body)),
      register: async (body) => finish(await api.auth.register(body)),
      logout,
    }),
    [user, status, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
