import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import apiClient from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [donorProfile, setDonorProfile] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('bloodconnect_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('bloodconnect_token')));

  const clearSession = useCallback(() => {
    localStorage.removeItem('bloodconnect_token');
    setToken(null);
    setUser(null);
    setDonorProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const currentToken = localStorage.getItem('bloodconnect_token');
    if (!currentToken) {
      setLoading(false);
      return null;
    }
    try {
      const response = await apiClient.get('/auth/me');
      const data = response.data?.data;
      setUser(data?.user || null);
      setDonorProfile(data?.donorProfile || null);
      return data;
    } catch (_error) {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (email, password) => {
    const response = await apiClient.post('/auth/login', { email, password });
    const { token: newToken, user: loggedUser, donorProfile: profile } = response.data.data;
    localStorage.setItem('bloodconnect_token', newToken);
    setToken(newToken);
    setUser(loggedUser);
    setDonorProfile(profile || null);
    return loggedUser;
  };

  const register = async (payload) => {
    const response = await apiClient.post('/auth/register', payload);
    const { token: newToken, user: createdUser, donorProfile: profile } = response.data.data;
    localStorage.setItem('bloodconnect_token', newToken);
    setToken(newToken);
    setUser(createdUser);
    setDonorProfile(profile || null);
    return createdUser;
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        donorProfile,
        setDonorProfile,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
