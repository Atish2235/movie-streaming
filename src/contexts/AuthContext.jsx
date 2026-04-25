import { createContext, useContext, useState, useEffect } from 'react';
import { me, logout } from '../services/authApi';
import { setAccessToken, setRefreshToken } from '../utils/security';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      setLoading(true);
      const userData = await me();
      setUser(userData.user);
      setIsAuthenticated(true);
      setIsAdmin(userData.user?.role === 'admin');
    } catch (err) {
      setUser(null);
      setIsAuthenticated(false);
      setIsAdmin(false);
      setAccessToken(null);
      setRefreshToken(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData.user);
    setIsAuthenticated(true);
    setIsAdmin(userData.user?.role === 'admin');
    setError('');
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear all auth state
      setUser(null);
      setIsAuthenticated(false);
      setIsAdmin(false);
      
      // Clear all cookies
      document.cookie.split(";").forEach(c => {
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
      
      // Clear local storage
      localStorage.clear();
      sessionStorage.clear();
    }
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated,
    isAdmin,
    checkAuth,
    login: handleLogin,
    logout: handleLogout,
    setError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
