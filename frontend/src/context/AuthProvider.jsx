import { useCallback, useEffect, useMemo, useState } from 'react';
import { setAuthToken, setUnauthorizedHandler } from '../services/apiClient.js';
import * as authService from '../services/authService.js';
import { ROLES } from '../utils/constants.js';
import { AuthContext } from './authContext.js';

/** The session is held in memory only, so reloading the page signs the user out. */
export default function AuthProvider({ children }) {
  const [session, setSession] = useState(null);

  const logout = useCallback(() => {
    setAuthToken(null);
    setSession(null);
  }, []);

  const login = useCallback(async (credentials) => {
    const { token, user } = await authService.login(credentials);
    setAuthToken(token);
    setSession({ token, user });
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      isManager: session?.user.role === ROLES.MANAGER,
      login,
      logout,
    }),
    [session, login, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
