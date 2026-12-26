import { createContext, useCallback, useEffect, useRef, useState } from "react";
import authService from "../services/authService.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const hasBootstrapped = useRef(false);

  const refreshUser = useCallback(async () => {
    setIsLoading(true);
    setAuthError("");
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      if (error.response?.status === 401) {
        setUser(null);
        return null;
      }
      setAuthError("We could not reach your account. Check your connection and try again.");
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasBootstrapped.current) return;
    hasBootstrapped.current = true;
    refreshUser().catch(() => {});
  }, [refreshUser]);

  const login = useCallback(async (credentials) => {
    const authenticatedUser = await authService.login(credentials);
    setUser(authenticatedUser);
    setAuthError("");
    return authenticatedUser;
  }, []);

  const register = useCallback(async (details) => {
    const authenticatedUser = await authService.register(details);
    setUser(authenticatedUser);
    setAuthError("");
    return authenticatedUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setAuthError("");
    }
  }, []);

  const updateProfile = useCallback(async (details) => {
    const updatedUser = await authService.updateProfile(details);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      authError,
      login,
      register,
      logout,
      refreshUser,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
}
