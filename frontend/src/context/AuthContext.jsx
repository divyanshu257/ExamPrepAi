import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getStatus, getMe, loginUser, registerUser, getToken, setToken, clearToken } from '../services/api';

const AuthContext = createContext(null);

/**
 * Holds the logged-in user for the whole app.
 * - Demo Mode (no MongoDB): no accounts, everyone can use the app without logging in.
 * - Live Mode: a saved token is checked with /api/auth/me on load.
 */
export function AuthProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  const [user, setUser] = useState(null);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      try {
        const status = await getStatus();
        const isDemo = status.data?.demoMode === true;
        if (!isMounted) return;
        setDemoMode(isDemo);

        if (!isDemo && getToken()) {
          try {
            const res = await getMe();
            if (isMounted) setUser(res.data?.user || null);
          } catch {
            clearToken();
          }
        }
      } catch {
        // Backend unreachable: treat like Demo Mode so the banner explains the problem
        if (isMounted) setDemoMode(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    init();

    // Fired by the API client when the server rejects the token
    const handleForcedLogout = () => setUser(null);
    window.addEventListener('auth:logout', handleForcedLogout);

    return () => {
      isMounted = false;
      window.removeEventListener('auth:logout', handleForcedLogout);
    };
  }, []);

  const login = async (email, password) => {
    const res = await loginUser({ email, password });
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (name, email, password) => {
    const res = await registerUser({ name, email, password });
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  return (
    <AuthContext.Provider value={{ user, demoMode, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
