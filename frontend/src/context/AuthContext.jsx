/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login as apiLogin, register as apiRegister, getMe } from '../api/auth.api';
import { getErrorMessage } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const normalizeUser = useCallback((u) => {
    if (!u) return null;
    const id = u._id || u.id || u.userId;
    return {
      ...u,
      _id: id,
      id: id,
      userId: id
    };
  }, []);

  const [user, setUser]       = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? normalizeUser(JSON.parse(stored)) : null;
    } catch { return null; }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  // Verify token on mount
  useEffect(() => {
    let isMounted = true;
    Promise.resolve().then(() => {
      if (!isMounted) return;
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      getMe()
        .then((res) => {
          if (!isMounted) return;
          const u = res.data?.data || res.data?.user || res.data;
          const normalized = normalizeUser(u);
          setUser(normalized);
          localStorage.setItem('user', JSON.stringify(normalized));
        })
        .catch(() => {
          if (!isMounted) return;
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        })
        .finally(() => {
          if (isMounted) setLoading(false);
        });
    });
    return () => {
      isMounted = false;
    };
  }, [normalizeUser]);

  const login = useCallback(async (credentials) => {
    setError(null);
    try {
      const res  = await apiLogin(credentials);
      const data = res.data?.data || res.data;
      const token = data.accessToken || data.token;
      const u = data.user || data;
      const normalized = normalizeUser(u);
      if (token) {
        localStorage.setItem('token', token);
      }
      localStorage.setItem('user', JSON.stringify(normalized));
      setUser(normalized);
      return normalized;
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      throw new Error(msg, { cause: err });
    }
  }, [normalizeUser]);

  const register = useCallback(async (payload) => {
    setError(null);
    try {
      const res  = await apiRegister(payload);
      const data = res.data?.data || res.data;
      const token = data.accessToken || data.token;
      const u = data.user || data;
      const normalized = normalizeUser(u);
      if (token) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(normalized));
        setUser(normalized);
      }
      return normalized;
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      throw new Error(msg, { cause: err });
    }
  }, [normalizeUser]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  const updateUser = useCallback((updated) => {
    const normalized = normalizeUser(updated);
    setUser(normalized);
    localStorage.setItem('user', JSON.stringify(normalized));
  }, [normalizeUser]);

  const hasRole = useCallback((...roles) => {
    return user && roles.includes(user.role);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, updateUser, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
