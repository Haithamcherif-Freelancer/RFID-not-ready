import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiClient } from '../api/client';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const storedToken = localStorage.getItem('ah_auth_token');
  const hasRealSession = Boolean(storedToken && storedToken !== 'mock-jwt-token-active');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('ah_auth_user');
    return hasRealSession && saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => hasRealSession ? storedToken : null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('ah_auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('ah_auth_user');
    }
  }, [user]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await apiClient.post('/auth/login', { email, password });
      const result = data.data;
      const loggedInUser = {
        ...result.user,
        role: String(result.user.role).toUpperCase(),
        // Normalize nfc_uid from either column name the DB may return
        nfc_uid: result.user.nfc_card_uid || result.user.nfc_uid || null,
      };
      setUser(loggedInUser);
      setToken(result.token);
      localStorage.setItem('ah_auth_token', result.token);
      localStorage.setItem('ah_auth_user', JSON.stringify(loggedInUser));
      return loggedInUser;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('ah_auth_token');
    localStorage.removeItem('ah_auth_user');
  };

  const role = user?.role || 'GUEST';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        role,
        // Admin = DB role "admin" → JWT role "ADMIN"
        isAdmin: role === 'ADMIN',
        // Chef  = DB role "chef"  → JWT role "CHEF"  (also includes admin)
        isChef:  role === 'CHEF' || role === 'ADMIN',
        // Worker = DB role "worker" → JWT role "WORKER"
        isWorker: role === 'WORKER',
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
