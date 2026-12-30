import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setStoredRefreshToken(null);
    if (mountedRef.current) setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      if (mountedRef.current) {
        setUser(null);
        setLoading(false);
      }
      return;
    }
    try {
      const data = await apiRequest('/api/auth/me', { auth: true });
      if (mountedRef.current) setUser(data.user || null);
    } catch (err) {
      // apiRequest already attempted a single refresh on 401.
      // Only clear the session on explicit authentication failures — keep it during transient network/5xx blips.
      if (err?.status === 401 || err?.status === 403) {
        clearSession();
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email, password) => {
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
  }, [refreshUser]);

  const register = useCallback(async (email, password, fullName) => {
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
  }, [refreshUser]);

  const forgotPassword = useCallback((email) =>
    apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: { email },
    }), []);

  const resendVerification = useCallback((email) =>
    apiRequest('/api/auth/resend-verification', {
      method: 'POST',
      body: { email },
    }), []);

  const sendEmailOtp = useCallback((email, fullName = '') =>
    apiRequest('/api/auth/otp/send', {
      method: 'POST',
      body: { email, fullName },
    }), []);

  const verifyEmailOtp = useCallback(async (email, token, fullName = '') => {
    const data = await apiRequest('/api/auth/otp/verify', {
      method: 'POST',
      body: { email, token, fullName },
    });
    if (data.accessToken) {
      setStoredToken(data.accessToken);
      if (data.refreshToken) setStoredRefreshToken(data.refreshToken);
      await refreshUser();
    }
    return data;
  }, [refreshUser]);

  const completeOAuthSession = useCallback(async (accessToken, refreshToken = null) => {
    if (!accessToken) return null;
    setStoredToken(accessToken);
    if (refreshToken) setStoredRefreshToken(refreshToken);
    await refreshUser();
    return true;
  }, [refreshUser]);

  const startGoogleSignIn = useCallback(async (redirectPath = '/my-gifts') => {
    const returnUrl = `${window.location.origin}/auth?redirect=${encodeURIComponent(redirectPath)}`;
    const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
    let supabaseUrl = '';
    if (rawSupabaseUrl) {
      try {
        supabaseUrl = new URL(rawSupabaseUrl).origin;
      } catch {
        supabaseUrl = rawSupabaseUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
      }
    }
    if (supabaseUrl) {
      window.location.href = `${supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(returnUrl)}`;
      return;
    }
    const data = await apiRequest(`/api/auth/oauth/google?redirect_to=${encodeURIComponent(returnUrl)}`);
    if (data?.url) {
      window.location.href = data.url;
    } else {
      throw new Error('Google sign-in URL could not be generated.');
    }
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      sendEmailOtp,
      verifyEmailOtp,
      completeOAuthSession,
      startGoogleSignIn,
      forgotPassword,
      resendVerification,
      logout,
      refreshUser,
    }),
    [
      user,
      loading,
      login,
      register,
      sendEmailOtp,
      verifyEmailOtp,
      completeOAuthSession,
      startGoogleSignIn,
      forgotPassword,
      resendVerification,
      logout,
      refreshUser,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
