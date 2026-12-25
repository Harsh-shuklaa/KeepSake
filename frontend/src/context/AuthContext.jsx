import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  apiRequest,
  getStoredToken,
  setStoredToken,
  getStoredRefreshToken,
  setStoredRefreshToken,
} from '../lib/apiClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = () => {
    setStoredToken(null);
    setStoredRefreshToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/api/auth/me', { auth: true });
      setUser(data.user || null);
    } catch {
      const refreshToken = getStoredRefreshToken();
      if (refreshToken) {
        try {
          const refreshed = await apiRequest('/api/auth/refresh', {
            method: 'POST',
            body: { refreshToken },
          });
          if (refreshed.accessToken) {
            setStoredToken(refreshed.accessToken);
            if (refreshed.refreshToken) setStoredRefreshToken(refreshed.refreshToken);
            const me = await apiRequest('/api/auth/me', { auth: true });
            setUser(me.user || null);
            return;
          }
        } catch {
          clearSession();
        }
      } else {
        clearSession();
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    if (data.accessToken) {
      setStoredToken(data.accessToken);
      if (data.refreshToken) setStoredRefreshToken(data.refreshToken);
      await refreshUser();
    }
    return data;
  };

  const register = async (email, password, fullName) => {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: { email, password, fullName },
    });
    if (data.session?.access_token) {
      setStoredToken(data.session.access_token);
      if (data.session.refresh_token) setStoredRefreshToken(data.session.refresh_token);
      await refreshUser();
    }
    return data;
  };

  const forgotPassword = (email) =>
    apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: { email },
    });

  const resendVerification = (email) =>
    apiRequest('/api/auth/resend-verification', {
      method: 'POST',
      body: { email },
    });

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, forgotPassword, resendVerification, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
