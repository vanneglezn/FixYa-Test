import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { normalizeRole } from '../utils/jwt';

const AuthContext = createContext(null);

function normalizeUser(profile) {
  if (!profile) return null;
  return {
    ...profile,
    nombre: profile.nombre || profile.nombre_completo,
    tipo_usuario: normalizeRole(profile.tipo_usuario),
  };
}

const getStoredUser = () => {
  try {
    const stored = localStorage.getItem('fixya_user');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => getStoredUser());
  const [booting, setBooting] = useState(true);

  const saveUser = useCallback((profile) => {
    const normalized = normalizeUser(profile);
    localStorage.setItem('fixya_user', JSON.stringify(normalized));
    setUser(normalized);
    return normalized;
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    localStorage.setItem('token', data.access_token);
    setToken(data.access_token);
    const profile = await authService.me();
    return saveUser(profile);
  }, [saveUser]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('fixya_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshMe = useCallback(async () => {
    if (!localStorage.getItem('token')) return null;
    const profile = await authService.me();
    return saveUser(profile);
  }, [saveUser]);

  useEffect(() => {
    let active = true;
    async function boot() {
      try {
        if (token) await refreshMe();
      } catch {
        logout();
      } finally {
        if (active) setBooting(false);
      }
    }
    boot();
    return () => { active = false; };
  }, []);

  const value = useMemo(() => ({
    token,
    user,
    role: normalizeRole(user?.tipo_usuario),
    isAuthenticated: Boolean(token),
    booting,
    login,
    logout,
    refreshMe,
  }), [token, user, booting, login, logout, refreshMe]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}

