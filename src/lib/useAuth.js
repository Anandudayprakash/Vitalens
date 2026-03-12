import { useState, useEffect, useCallback } from 'react';
import { authService } from './authService.js';

/**
 * useAuth Hook
 * Manages user authentication state in React components
 * 
 * Usage:
 * const { user, session, loading, signIn, signUp, signOut } = useAuth();
 */
export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth state on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const currentUser = await authService.getCurrentUser();
        const currentSession = await authService.getCurrentSession();
        setUser(currentUser);
        setSession(currentSession);
      } catch (err) {
        console.error('Auth initialization error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    // Subscribe to auth state changes
    const { data: { subscription } } = authService.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user || null);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    const result = await authService.signIn(email, password);
    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
    return result;
  }, []);

  const signUp = useCallback(async (email, password, metadata) => {
    setLoading(true);
    setError(null);
    const result = await authService.signUp(email, password, metadata);
    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
    return result;
  }, []);

  const signOut = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await authService.signOut();
    if (!result.success) {
      setError(result.error);
    } else {
      setUser(null);
      setSession(null);
    }
    setLoading(false);
    return result;
  }, []);

  const updateProfile = useCallback(async (updates) => {
    setLoading(true);
    setError(null);
    const result = await authService.updateProfile(updates);
    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
    return result;
  }, []);

  const resetPassword = useCallback(async (email) => {
    setLoading(true);
    setError(null);
    const result = await authService.resetPassword(email);
    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
    return result;
  }, []);

  return {
    user,
    session,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    updateProfile,
    resetPassword,
    isAuthenticated: !!user && !!session,
  };
};
