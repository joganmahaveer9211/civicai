import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { authApi, tokenStore } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(tokenStore.user);

  // portal: 'citizen' or 'admin' - the backend rejects the wrong role for that portal
  const login = useCallback(async (email, password, portal) => {
    const { data } = await authApi.login({ email, password, portal });
    tokenStore.save({ access: data.access, refresh: data.refresh, user: data.user });
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  const updateUser = useCallback((u) => {
    tokenStore.save({ user: u });
    setUser(u);
  }, []);

  const value = useMemo(() => ({ user, login, logout, updateUser }), [user, login, logout, updateUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
