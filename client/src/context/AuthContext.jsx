import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

export const AuthContext = createContext(null);

const AuthContextProvider = ({ children }) => {
	const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('cloud-chat-token') || null);

  const saveAuth = useCallback((nextToken, nextUser) => {
    localStorage.setItem('cloud-chat-token', nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem('cloud-chat-token');
    setToken(null);
    setUser(null);
  }, []);

  const loginUser = useCallback(
    async (email, password) => {
      const response = await api.post('/auth/login', { email, password });
      saveAuth(response.data.token, response.data.user);
      return response.data.user;
    },
    [saveAuth]
  );

  const registerUser = useCallback(
    async (name, email, password) => {
      const response = await api.post('/auth/register', { name, email, password });
      saveAuth(response.data.token, response.data.user);
      return response.data.user;
    },
    [saveAuth]
  );

  useEffect(() => {
    const initAuth = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await api.get('/users/profile');
        setUser(response.data.user);
      } catch (error) {
        clearAuth();
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, [clearAuth, token]);

  const value = useMemo(
    () => ({
		isLoading,
      user,
      token,
      isAuthenticated: Boolean(user && token),
      loginUser,
      registerUser,
      logout: clearAuth
    }),
    [clearAuth, isLoading, loginUser, registerUser, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContextProvider;
